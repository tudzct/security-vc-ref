import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getCheckoutOptions,
  getSavedAddresses,
  saveSavedAddress,
  toUiApiError,
  type CheckoutOptions,
  type SavedAddress,
  type SavedAddressSlot,
  type SavedAddressType,
} from '../../api';

interface AddressDraft {
  firstName: string;
  lastName: string;
  company: string;
  addressLine: string;
  countryCode: string;
  regionCode: string;
  cityCode: string;
  postalCode: string;
  email: string;
  phone: string;
}

type FieldErrors = Partial<Record<keyof AddressDraft, string>>;
type Reconciliation = 'none' | 'conflict' | 'uncertain';

interface SlotState {
  revision: number;
  saved: SavedAddress | null;
  draft: AddressDraft;
  errors: FieldErrors;
  saving: boolean;
  notice: string;
  problem: string;
  reconciliation: Reconciliation;
}

interface Props {
  readonly onDirtyChange: (dirty: boolean) => void;
  readonly onSessionExpired: () => void;
}

export function SavedAddressesSection({ onDirtyChange, onSessionExpired }: Props) {
  const [slots, setSlots] = useState<Record<SavedAddressType, SlotState>>({ billing: emptySlot(), shipping: emptySlot() });
  const [options, setOptions] = useState<CheckoutOptions>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const requestNumber = useRef(0);

  const loadAll = useCallback(async () => {
    const current = ++requestNumber.current;
    const controller = new AbortController();
    setLoading(true);
    setLoadError('');
    try {
      const [addresses, nextOptions] = await Promise.all([getSavedAddresses(controller.signal), getCheckoutOptions(controller.signal)]);
      if (current !== requestNumber.current) return;
      setSlots({ billing: fromSlot(addresses.billing), shipping: fromSlot(addresses.shipping) });
      setOptions(nextOptions);
    } catch (error: unknown) {
      if (current !== requestNumber.current) return;
      const ui = readableError(error);
      if (ui.statusCode === 401) { onSessionExpired(); return; }
      setLoadError(error instanceof Error && error.message === 'MALFORMED_SAVED_ADDRESSES'
        ? 'Unable to load saved addresses. Please try again.' : ui.message);
    } finally {
      if (current === requestNumber.current) setLoading(false);
    }
  }, [onSessionExpired]);

  useEffect(() => { void loadAll(); return () => { requestNumber.current += 1; }; }, [loadAll]);

  const dirty = useMemo(() => isDirty(slots.billing) || isDirty(slots.shipping), [slots]);
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);

  const change = (type: SavedAddressType, field: keyof AddressDraft, value: string) => {
    setSlots((current) => ({ ...current, [type]: updateDraft(current[type], field, value) }));
  };

  const save = async (type: SavedAddressType) => {
    const current = slots[type];
    if (current.saving || current.reconciliation !== 'none' || !options) return;
    const nextErrors = validate(current.draft, options);
    if (Object.keys(nextErrors).length > 0) {
      setSlots((state) => ({ ...state, [type]: { ...state[type], errors: nextErrors, notice: '', problem: 'Please correct the highlighted fields.' } }));
      return;
    }
    setSlots((state) => ({ ...state, [type]: { ...state[type], saving: true, errors: {}, notice: '', problem: '' } }));
    try {
      const result = await saveSavedAddress(type, { expectedRevision: current.revision, address: normalize(current.draft) });
      setSlots((state) => ({ ...state, [type]: {
        ...state[type], revision: result.revision, saved: result.address, draft: toDraft(result.address), saving: false,
        reconciliation: 'none', notice: type === 'billing' ? 'Billing address saved.' : 'Shipping address saved.', problem: '', errors: {},
      } }));
    } catch (error: unknown) {
      const ui = readableError(error);
      if (ui.statusCode === 401) { onSessionExpired(); return; }
      const serverErrors = mapErrors(ui.errors);
      const conflict = ui.statusCode === 409;
      const uncertain = ui.statusCode === undefined || error instanceof Error && error.message === 'MALFORMED_SAVED_ADDRESS';
      setSlots((state) => ({ ...state, [type]: {
        ...state[type], saving: false, errors: serverErrors,
        reconciliation: conflict ? 'conflict' : uncertain ? 'uncertain' : 'none',
        problem: conflict
          ? 'This address changed elsewhere. Reload it before saving again.'
          : uncertain
            ? 'We could not confirm the address update. Reload this address before trying again.'
            : ui.message,
      } }));
    }
  };

  const reloadSlot = async (type: SavedAddressType) => {
    setSlots((state) => ({ ...state, [type]: { ...state[type], saving: true, problem: '', notice: '' } }));
    try {
      const addresses = await getSavedAddresses();
      setSlots((state) => ({ ...state, [type]: fromSlot(addresses[type]) }));
    } catch (error: unknown) {
      const ui = readableError(error);
      if (ui.statusCode === 401) { onSessionExpired(); return; }
      setSlots((state) => ({ ...state, [type]: { ...state[type], saving: false, problem: 'Unable to load saved addresses. Please try again.' } }));
    }
  };

  if (loading) return <div className="grid gap-6 xl:grid-cols-2"><AddressSkeleton title="Billing Address"/><AddressSkeleton title="Shipping Address"/></div>;
  if (loadError || !options) return <div className="rounded-sm border border-[#e4e7e9] bg-white p-6 text-sm text-red-700" role="alert">{loadError || 'Unable to load saved addresses. Please try again.'}<button className="ml-3 font-semibold underline" onClick={() => void loadAll()}>Retry</button></div>;

  return <div className="grid gap-6 xl:grid-cols-2">
    {(['billing', 'shipping'] as const).map((type) => <AddressPanel
      key={type} type={type} state={slots[type]} options={options}
      onChange={(field, value) => change(type, field, value)} onSave={() => void save(type)} onReload={() => void reloadSlot(type)}
    />)}
  </div>;
}

function AddressPanel({ type, state, options, onChange, onSave, onReload }: {
  readonly type: SavedAddressType;
  readonly state: SlotState;
  readonly options: CheckoutOptions;
  readonly onChange: (field: keyof AddressDraft, value: string) => void;
  readonly onSave: () => void;
  readonly onReload: () => void;
}) {
  const country = options.countries.find((item) => item.code === state.draft.countryCode);
  const region = country?.regions.find((item) => item.code === state.draft.regionCode);
  const validation = validate(state.draft, options);
  const canSave = isDirty(state) && Object.keys(validation).length === 0 && !state.saving && state.reconciliation === 'none';
  const title = type === 'billing' ? 'Billing Address' : 'Shipping Address';
  return <section className="overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white">
    <h2 className="h-[52px] border-b border-[#e4e7e9] px-6 py-4 text-sm font-medium uppercase text-[#191c1f]">{title}</h2>
    <div className="space-y-4 p-6">
      {!state.saved && <p className="text-sm text-[#5f6c72]">No saved {type} address.</p>}
      {state.problem && <div className="rounded-sm bg-red-50 p-3 text-sm text-red-700" role="alert">{state.problem}{state.reconciliation !== 'none' && <button className="ml-2 font-semibold underline" onClick={onReload}>Reload this address</button>}</div>}
      {state.notice && <p className="rounded-sm bg-green-50 p-3 text-sm text-green-800" role="status">{state.notice}</p>}
      <fieldset disabled={state.saving} className="space-y-4">
        <div className="grid grid-cols-2 gap-4"><Field label="First Name" error={state.errors.firstName ?? validation.firstName}><input className={controlClass} value={state.draft.firstName} onChange={(event) => onChange('firstName', event.target.value)}/></Field><Field label="Last Name" error={state.errors.lastName ?? validation.lastName}><input className={controlClass} value={state.draft.lastName} onChange={(event) => onChange('lastName', event.target.value)}/></Field></div>
        <Field label={<>Company Name <span className="text-[#5f6c72]">(Optional)</span></>} error={state.errors.company ?? validation.company}><input className={controlClass} value={state.draft.company} onChange={(event) => onChange('company', event.target.value)}/></Field>
        <Field label="Address" error={state.errors.addressLine ?? validation.addressLine}><input className={controlClass} value={state.draft.addressLine} onChange={(event) => onChange('addressLine', event.target.value)}/></Field>
        <Field label="Country" error={state.errors.countryCode ?? validation.countryCode}><select className={controlClass} value={state.draft.countryCode} onChange={(event) => onChange('countryCode', event.target.value)}><option value="">Select...</option>{options.countries.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select></Field>
        <Field label="Region/State" error={state.errors.regionCode ?? validation.regionCode}><select className={controlClass} value={state.draft.regionCode} onChange={(event) => onChange('regionCode', event.target.value)}><option value="">Select...</option>{country?.regions.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select></Field>
        <div className="grid grid-cols-2 gap-4"><Field label="City" error={state.errors.cityCode ?? validation.cityCode}><select className={controlClass} value={state.draft.cityCode} onChange={(event) => onChange('cityCode', event.target.value)}><option value="">Select...</option>{region?.cities.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select></Field><Field label="Zip Code" error={state.errors.postalCode ?? validation.postalCode}><input className={controlClass} inputMode="numeric" value={state.draft.postalCode} onChange={(event) => onChange('postalCode', event.target.value)}/></Field></div>
        <Field label="Email" error={state.errors.email ?? validation.email}><input className={controlClass} type="email" value={state.draft.email} onChange={(event) => onChange('email', event.target.value)}/></Field>
        <Field label="Phone Number" error={state.errors.phone ?? validation.phone}><input className={controlClass} type="tel" placeholder="+14155550123" value={state.draft.phone} onChange={(event) => onChange('phone', event.target.value)}/></Field>
      </fieldset>
      {isDirty(state) && <p className="text-sm text-amber-700">Unsaved changes will be lost if you leave this page.</p>}
      <button className="h-12 rounded-[2px] bg-[#fa8232] px-6 text-sm font-bold uppercase tracking-[.012em] text-white disabled:cursor-not-allowed disabled:opacity-50" disabled={!canSave} onClick={onSave}>{state.saving ? 'SAVING…' : 'SAVE CHANGES'}</button>
    </div>
  </section>;
}

function Field({ label, error, children }: { readonly label: React.ReactNode; readonly error?: string; readonly children: React.ReactNode }) {
  return <label className="block text-sm text-[#191c1f]"><span className="mb-2 block">{label}</span>{children}{error && <span className="mt-1 block text-xs text-[#b42318]">{error}</span>}</label>;
}

function AddressSkeleton({ title }: { readonly title: string }) { return <section className="min-h-[300px] rounded-[4px] border border-[#e4e7e9] bg-white"><h2 className="border-b border-[#e4e7e9] px-6 py-4 text-sm font-medium uppercase">{title}</h2><p className="p-6 text-sm text-[#5f6c72]" role="status">Loading saved address…</p></section>; }

const controlClass = 'h-11 w-full rounded-[2px] border border-[#e4e7e9] bg-white px-[15px] text-sm text-[#475156] outline-none focus:border-[#fa8232] disabled:bg-[#f2f4f5]';
const emptyDraft: AddressDraft = { firstName: '', lastName: '', company: '', addressLine: '', countryCode: '', regionCode: '', cityCode: '', postalCode: '', email: '', phone: '' };

function emptySlot(): SlotState { return { revision: 0, saved: null, draft: { ...emptyDraft }, errors: {}, saving: false, notice: '', problem: '', reconciliation: 'none' }; }
function fromSlot(slot: SavedAddressSlot): SlotState { return { revision: slot.revision, saved: slot.address, draft: slot.address ? toDraft(slot.address) : { ...emptyDraft }, errors: {}, saving: false, notice: '', problem: '', reconciliation: 'none' }; }
function toDraft(value: SavedAddress): AddressDraft { return { ...value, company: value.company ?? '' }; }
function normalize(value: AddressDraft): SavedAddress { return { firstName: value.firstName.trim(), lastName: value.lastName.trim(), company: value.company.trim() || null, addressLine: value.addressLine.trim(), countryCode: value.countryCode, regionCode: value.regionCode, cityCode: value.cityCode, postalCode: value.postalCode.trim(), email: value.email.trim().toLowerCase(), phone: value.phone.trim() }; }
function isDirty(state: SlotState): boolean {
  if (state.saved === null) return Object.values(state.draft).some((value) => value.trim() !== '');
  return JSON.stringify(normalize(state.draft)) !== JSON.stringify(state.saved);
}
function updateDraft(state: SlotState, field: keyof AddressDraft, value: string): SlotState {
  let draft = { ...state.draft, [field]: value };
  if (field === 'countryCode') draft = { ...draft, regionCode: '', cityCode: '' };
  if (field === 'regionCode') draft = { ...draft, cityCode: '' };
  return { ...state, draft, errors: { ...state.errors, [field]: undefined }, notice: '', problem: state.reconciliation === 'none' ? '' : state.problem };
}
function validate(value: AddressDraft, options: CheckoutOptions): FieldErrors {
  const result: FieldErrors = {};
  const first = [...value.firstName.trim()].length; if (first < 1 || first > 100) result.firstName = 'First name must contain 1 to 100 characters.';
  const last = [...value.lastName.trim()].length; if (last < 1 || last > 100) result.lastName = 'Last name must contain 1 to 100 characters.';
  if (value.company.trim() && [...value.company.trim()].length > 100) result.company = 'Company must contain at most 100 characters.';
  const line = [...value.addressLine.trim()].length; if (line < 1 || line > 200) result.addressLine = 'Address must contain 1 to 200 characters.';
  const country = options.countries.find((item) => item.code === value.countryCode); if (!country) result.countryCode = 'Select a supported country.';
  const region = country?.regions.find((item) => item.code === value.regionCode); if (!region) result.regionCode = 'Select a supported region.';
  if (!region?.cities.some((item) => item.code === value.cityCode)) result.cityCode = 'Select a supported city.';
  if (!/^\d{5}$/.test(value.postalCode.trim())) result.postalCode = 'Postal code must contain exactly five digits.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email.trim()) || value.email.trim().length > 254) result.email = 'Enter a valid email address.';
  if (!/^\+[1-9]\d{7,14}$/.test(value.phone.trim())) result.phone = 'Use international format, for example +14155550123.';
  return result;
}
function mapErrors(errors?: Record<string, string[]>): FieldErrors { const result: FieldErrors = {}; if (!errors) return result; for (const [path, messages] of Object.entries(errors)) { const field = path.replace(/^address\./, '') as keyof AddressDraft; if (field in emptyDraft) result[field] = messages[0] ?? 'Invalid value.'; } return result; }
function readableError(error: unknown): ReturnType<typeof toUiApiError> { if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string' && 'kind' in error) return { message: error.message }; return toUiApiError(error); }
