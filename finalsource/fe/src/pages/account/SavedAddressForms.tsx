import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { getCheckoutOptions, type CheckoutOptions } from '../../api/checkout';
import { getSavedAddresses, saveSavedAddress, type SavedAddress, type SavedAddressSlot, type SavedAddressType } from '../../api/savedAddresses';
import caretDownIcon from '../../assets/figma/uc013/4e117.svg';

type AddressDraft = Omit<SavedAddress, 'company'> & { company: string };
type SlotStates<T> = Record<SavedAddressType, T>;
type Recovery = 'none' | 'conflict' | 'uncertain';

const emptyAddress = (): AddressDraft => ({ firstName: '', lastName: '', company: '', addressLine: '', countryCode: '', regionCode: '', cityCode: '', postalCode: '', email: '', phone: '' });
const toDraft = (address: SavedAddress | null): AddressDraft => address ? { ...address, company: address.company ?? '' } : emptyAddress();
const addressFields = (value: AddressDraft): SavedAddress => ({
  firstName: value.firstName.trim(), lastName: value.lastName.trim(), company: value.company.trim() || null,
  addressLine: value.addressLine.trim(), countryCode: value.countryCode, regionCode: value.regionCode,
  cityCode: value.cityCode, postalCode: value.postalCode.trim(), email: value.email.trim().toLowerCase(), phone: value.phone.trim(),
});
const sameAddress = (draft: AddressDraft, saved: SavedAddress | null) => {
  const fields = addressFields(draft);
  if (saved === null) return Object.values(fields).every((value) => value === '' || value === null);
  return JSON.stringify(fields) === JSON.stringify(saved);
};

function validateAddress(value: AddressDraft, options: CheckoutOptions | null): string | null {
  const chars = (text: string) => Array.from(text.trim()).length;
  if (chars(value.firstName) < 1 || chars(value.firstName) > 100 || chars(value.lastName) < 1 || chars(value.lastName) > 100 ||
      chars(value.company) > 100 || chars(value.addressLine) < 1 || chars(value.addressLine) > 200) return 'Enter the required name and address fields.';
  if (!options?.countries.some((country) => country.code === value.countryCode && country.regions.some((region) => region.code === value.regionCode && region.cities.some((city) => city.code === value.cityCode)))) return 'Choose a supported country, region, and city.';
  if (!/^[0-9]{5}$/.test(value.postalCode.trim())) return 'Postal code must contain exactly five digits.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email.trim()) || value.email.trim().length > 254) return 'Enter a valid email address.';
  if (!/^\+[1-9][0-9]{7,14}$/.test(value.phone.trim())) return 'Enter a phone number with a plus sign and 8 to 15 digits.';
  return null;
}

function errorStatus(error: unknown): number | null {
  return axios.isAxiosError(error) ? error.response?.status ?? null : null;
}

export function SavedAddressForms({ onDirtyChange }: { onDirtyChange: (dirty: boolean) => void }) {
  const navigate = useNavigate();
  const [saved, setSaved] = useState<SlotStates<SavedAddressSlot> | null>(null);
  const [drafts, setDrafts] = useState<SlotStates<AddressDraft>>({ billing: emptyAddress(), shipping: emptyAddress() });
  const [options, setOptions] = useState<CheckoutOptions | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [saving, setSaving] = useState<SlotStates<boolean>>({ billing: false, shipping: false });
  const [messages, setMessages] = useState<SlotStates<string | null>>({ billing: null, shipping: null });
  const [recovery, setRecovery] = useState<SlotStates<Recovery>>({ billing: 'none', shipping: 'none' });

  const dirty = useMemo(() => Boolean(saved && (['billing', 'shipping'] as const).some((type) => !sameAddress(drafts[type], saved[type].address))), [drafts, saved]);
  useEffect(() => { onDirtyChange(dirty); }, [dirty, onDirtyChange]);

  const loadAll = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setLoadingError(null);
    const [addressResult, optionsResult] = await Promise.allSettled([getSavedAddresses(signal), getCheckoutOptions()]);
    if (signal?.aborted) return;
    if (addressResult.status === 'fulfilled') {
      setSaved(addressResult.value);
      setDrafts({ billing: toDraft(addressResult.value.billing.address), shipping: toDraft(addressResult.value.shipping.address) });
      setRecovery({ billing: 'none', shipping: 'none' });
    } else {
      const status = errorStatus(addressResult.reason);
      if (status === 401) {
        navigate('/sign-in', { replace: true });
      } else {
        setLoadingError('Unable to load saved addresses. Please try again.');
      }
    }
    if (optionsResult.status === 'fulfilled') setOptions(optionsResult.value);
    else setLoadingError('Address location options are unavailable. Please try again.');
    setLoading(false);
  }, [navigate]);

  useEffect(() => {
    const controller = new AbortController();
    void loadAll(controller.signal);
    return () => controller.abort();
  }, [loadAll]);

  const update = (type: SavedAddressType, field: keyof AddressDraft, value: string) => {
    setDrafts((current) => ({
      ...current,
      [type]: {
        ...current[type], [field]: value,
        ...(field === 'countryCode' ? { regionCode: '', cityCode: '' } : {}),
        ...(field === 'regionCode' ? { cityCode: '' } : {}),
      },
    }));
    setMessages((current) => ({ ...current, [type]: null }));
  };

  const reloadSlot = async (type: SavedAddressType) => {
    try {
      const current = await getSavedAddresses();
      setSaved((previous) => previous ? { ...previous, [type]: current[type] } : current);
      setDrafts((previous) => ({ ...previous, [type]: toDraft(current[type].address) }));
      setRecovery((previous) => ({ ...previous, [type]: 'none' }));
      setMessages((previous) => ({ ...previous, [type]: null }));
    } catch (error) {
      if (errorStatus(error) === 401) navigate('/sign-in', { replace: true });
      else setMessages((previous) => ({ ...previous, [type]: 'Unable to load saved addresses. Please try again.' }));
    }
  };

  const save = async (type: SavedAddressType) => {
    if (!saved || saving[type] || recovery[type] !== 'none' || !options) return;
    const issue = validateAddress(drafts[type], options);
    if (issue) { setMessages((previous) => ({ ...previous, [type]: issue })); return; }
    setSaving((previous) => ({ ...previous, [type]: true }));
    setMessages((previous) => ({ ...previous, [type]: null }));
    try {
      const result = await saveSavedAddress(type, { expectedRevision: saved[type].revision, address: addressFields(drafts[type]) });
      const slot = { revision: result.revision, address: result.address };
      setSaved((previous) => previous ? { ...previous, [type]: slot } : previous);
      setDrafts((previous) => ({ ...previous, [type]: toDraft(result.address) }));
      setMessages((previous) => ({ ...previous, [type]: result.type === 'billing' ? 'Billing address saved.' : 'Shipping address saved.' }));
      setRecovery((previous) => ({ ...previous, [type]: 'none' }));
    } catch (error) {
      const status = errorStatus(error);
      if (status === 401) {
        setSaved(null);
        setDrafts({ billing: emptyAddress(), shipping: emptyAddress() });
        navigate('/sign-in', { replace: true });
      } else if (status === 409) {
        setRecovery((previous) => ({ ...previous, [type]: 'conflict' }));
        setMessages((previous) => ({ ...previous, [type]: 'This address changed elsewhere. Reload it before saving again.' }));
      } else if (!axios.isAxiosError(error) || !error.response) {
        setRecovery((previous) => ({ ...previous, [type]: 'uncertain' }));
        setMessages((previous) => ({ ...previous, [type]: 'Unable to confirm this save. Reload the address before deciding what to do next.' }));
      } else if (status === 422) {
        setMessages((previous) => ({ ...previous, [type]: 'This location is outside the supported address area.' }));
      } else if (status === 400) {
        setMessages((previous) => ({ ...previous, [type]: 'Please correct the highlighted fields.' }));
      } else {
        setMessages((previous) => ({ ...previous, [type]: 'Saved addresses are temporarily unavailable. Please try again later.' }));
      }
    } finally {
      setSaving((previous) => ({ ...previous, [type]: false }));
    }
  };

  const renderPanel = (type: SavedAddressType) => {
    const value = drafts[type];
    const slot = saved?.[type];
    const formDirty = Boolean(slot && !sameAddress(value, slot.address));
    const issue = validateAddress(value, options);
    const country = options?.countries.find((item) => item.code === value.countryCode);
    const region = country?.regions.find((item) => item.code === value.regionCode);
    const disabled = loading || !slot || saving[type] || recovery[type] !== 'none' || !formDirty || Boolean(issue);
    const header = type === 'billing' ? 'Billing Address' : 'Shipping Address';
    const textInput = (field: keyof AddressDraft, label: string, maxLength: number, typeName = 'text', className = '') => (
      <label key={field} htmlFor={`${type}-${field}`} className={`flex min-w-0 flex-col gap-2 text-sm text-[#191c1f] ${className}`}>
        <span>{label}</span>
        <input id={`${type}-${field}`} type={typeName} value={value[field]} maxLength={maxLength} onChange={(event) => update(type, field, event.target.value)} disabled={loading || !slot || saving[type]} className="h-11 w-full rounded-[2px] border border-[#e4e7e9] bg-white px-4 text-sm text-[#475156] outline-none focus:border-[#fa8232] disabled:bg-[#f7f8f9]" />
      </label>
    );
    const select = (field: 'countryCode' | 'regionCode' | 'cityCode', label: string, choices: Array<{ code: string; name: string }>, lock: boolean) => (
      <label key={field} htmlFor={`${type}-${field}`} className="flex min-w-0 flex-col gap-2 text-sm text-[#191c1f]">
        <span>{label}</span>
        <div className="relative">
          <select id={`${type}-${field}`} value={value[field]} onChange={(event) => update(type, field, event.target.value)} disabled={loading || !slot || saving[type] || lock} className="h-11 w-full appearance-none rounded-[2px] border border-[#e4e7e9] bg-white px-4 pr-10 text-sm text-[#475156] outline-none focus:border-[#fa8232] disabled:bg-[#f7f8f9]">
            <option value="">Select...</option>{choices.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
          </select>
          <img src={caretDownIcon} alt="" aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 h-[14px] w-[14px] -translate-y-1/2" />
        </div>
      </label>
    );
    return <section key={type} className="min-w-0 overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white">
      <h2 className="border-b border-[#e4e7e9] px-6 py-4 text-sm font-medium uppercase leading-5 text-[#191c1f]">{header}</h2>
      {loading ? <p role="status" className="p-6 text-sm text-[#5f6c72]">Loading saved address…</p> : !slot ? <div className="p-6 text-sm text-[#5f6c72]">{loadingError ?? 'Unable to load this saved address.'}</div> : (
        <form noValidate onSubmit={(event) => { event.preventDefault(); void save(type); }} className="flex flex-col gap-6 p-6">
          {formDirty && <p role="status" className="text-sm text-[#8a4f12]">Unsaved changes will be lost if you leave this page.</p>}
          {!slot.address && <p className="text-sm text-[#5f6c72]">No saved {type} address.</p>}
          <div className="grid grid-cols-2 gap-4">
            {textInput('firstName', 'First Name', 100)}{textInput('lastName', 'Last Name', 100)}
          </div>
          {textInput('company', 'Company Name (Optional)', 100)}
          {textInput('addressLine', 'Address', 200)}
          {select('countryCode', 'Country', options?.countries ?? [], false)}
          {select('regionCode', 'Region/State', country?.regions ?? [], !country)}
          <div className="grid grid-cols-2 gap-4">
            {select('cityCode', 'City', region?.cities ?? [], !region)}{textInput('postalCode', 'Zip Code', 5)}
          </div>
          {textInput('email', 'Email', 254, 'email')}
          {textInput('phone', 'Phone Number', 16, 'tel')}
          {messages[type] && <p role={recovery[type] === 'uncertain' ? 'status' : 'alert'} className="text-sm text-[#9b3518]">{messages[type]}</p>}
          {recovery[type] !== 'none' && <button type="button" onClick={() => void reloadSlot(type)} className="self-start text-sm font-semibold text-[#1b6392] underline">Reload this address</button>}
          {!messages[type] && formDirty && issue && <p role="status" className="text-sm text-[#5f6c72]">{issue}</p>}
          <button type="submit" disabled={disabled} className="min-h-12 self-start rounded-[2px] bg-[#fa8232] px-6 text-sm font-bold uppercase text-white hover:bg-[#ef7629] disabled:cursor-not-allowed disabled:opacity-60">
            {saving[type] ? 'Saving…' : 'SAVE CHANGES'}
          </button>
        </form>
      )}
    </section>;
  };

  return <div className="mt-6 grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">
    {loadingError && <div role="alert" className="xl:col-span-2 rounded border border-[#f3c8bd] bg-[#fff6f3] p-4 text-sm text-[#9b3518]">{loadingError} <button type="button" onClick={() => {
      if (!saved) void loadAll();
      else void getCheckoutOptions().then(setOptions).then(() => setLoadingError(null)).catch(() => setLoadingError('Address location options are unavailable. Please try again.'));
    }} className="ml-2 font-semibold underline">Retry</button></div>}
    {renderPanel('billing')}{renderPanel('shipping')}
  </div>;
}
