import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import axios from 'axios';
import { getCheckoutOptions, type CheckoutOptions } from '../../api/checkout';
import { savedAddressApi, savedAddressError, type SavedAddress, type SavedAddressType } from '../../api/saved-address';
import { useAuth } from '../../context/useAuth';
import { useNavigate } from 'react-router-dom';

const emptyAddress: SavedAddress = { firstName: '', lastName: '', company: null, addressLine: '', countryCode: '', regionCode: '', cityCode: '', postalCode: '', email: '', phone: '' };
type FieldErrors = Partial<Record<keyof SavedAddress, string[]>>;
type PanelState = { saved: SavedAddress | null; draft: SavedAddress; revision: number; loading: boolean; saving: boolean; error: string; notice: string; fieldErrors: FieldErrors; blocked: boolean; conflict: boolean };
const initialPanel = (): PanelState => ({ saved: null, draft: { ...emptyAddress }, revision: 0, loading: true, saving: false, error: '', notice: '', fieldErrors: {}, blocked: false, conflict: false });

function clone(address: SavedAddress | null): SavedAddress { return address ? { ...address } : { ...emptyAddress }; }
function same(left: SavedAddress, right: SavedAddress): boolean { return JSON.stringify(left) === JSON.stringify(right); }
function validate(address: SavedAddress, options: CheckoutOptions | null): FieldErrors {
  const errors: FieldErrors = {};
  const checkLength = (key: keyof SavedAddress, min: number, max: number) => { const value = String(address[key] ?? '').trim(); const length = Array.from(value).length; if (length < min || length > max) errors[key] = [`${key} must be ${min}–${max} characters.`]; };
  checkLength('firstName', 1, 100); checkLength('lastName', 1, 100); checkLength('addressLine', 1, 200);
  if (address.company !== null && address.company.trim() && Array.from(address.company.trim()).length > 100) errors.company = ['Company must be no more than 100 characters.'];
  if (!address.countryCode || !options?.countries.some((country) => country.code === address.countryCode)) errors.countryCode = ['Select a supported country.'];
  const country = options?.countries.find((item) => item.code === address.countryCode);
  if (!address.regionCode || !country?.regions.some((region) => region.code === address.regionCode)) errors.regionCode = ['Select a supported region.'];
  const region = country?.regions.find((item) => item.code === address.regionCode);
  if (!address.cityCode || !region?.cities.some((city) => city.code === address.cityCode)) errors.cityCode = ['Select a supported city.'];
  if (!/^\d{5}$/.test(address.postalCode)) errors.postalCode = ['ZIP code must be five ASCII digits.'];
  if (address.email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email.trim())) errors.email = ['Enter a valid email address.'];
  if (!/^\+[1-9][0-9]{7,14}$/.test(address.phone.trim())) errors.phone = ['Phone must use + and 8–15 ASCII digits.'];
  return errors;
}

function normalized(address: SavedAddress): SavedAddress { return { ...address, firstName: address.firstName.trim(), lastName: address.lastName.trim(), company: address.company?.trim() || null, addressLine: address.addressLine.trim(), email: address.email.trim().toLowerCase(), phone: address.phone.trim() }; }

function AddressPanel({ type, state, options, onChange, onSubmit, onReload }: { type: SavedAddressType; state: PanelState; options: CheckoutOptions | null; onChange: (key: keyof SavedAddress, value: string) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void; onReload: () => void }) {
  const title = type === 'billing' ? 'Billing Address' : 'Shipping Address';
  const input = (key: keyof SavedAddress, label: string, optional = false) => <label className="saved-address-field" key={key}><span>{label}{optional && <em> (Optional)</em>}</span><input value={String(state.draft[key] ?? '')} onChange={(event) => onChange(key, event.target.value)} disabled={state.loading || state.saving || state.blocked} aria-invalid={Boolean(state.fieldErrors[key])} />{state.fieldErrors[key] && <small role="alert">{state.fieldErrors[key]?.[0]}</small>}</label>;
  const country = options?.countries.find((item) => item.code === state.draft.countryCode);
  const region = country?.regions.find((item) => item.code === state.draft.regionCode);
  const dirty = !state.loading && !same(state.draft, clone(state.saved));
  return <section className="profile-address-panel" aria-labelledby={`${type}-address-heading`}><div className="profile-address-heading"><h2 id={`${type}-address-heading`}>{title}</h2></div><form className="profile-address-body" onSubmit={onSubmit} noValidate>
    {state.loading && <p role="status">Loading saved {type} address…</p>}
    {!state.loading && !state.saved && !state.error && <p className="profile-address-empty">No saved {type} address.</p>}
    {state.error && <div className="profile-alert" role="alert"><p>{state.error}</p><button className="text-link" type="button" onClick={onReload} disabled={state.loading || state.saving}>Reload this address</button></div>}
    {state.notice && <p className="profile-notice" role="status">{state.notice}</p>}
    {!state.loading && <div className="saved-address-fields">{input('firstName', 'First Name')}{input('lastName', 'Last Name')}{input('company', 'Company', true)}{input('addressLine', 'Address')}
      <label className="saved-address-field"><span>Country</span><select value={state.draft.countryCode} disabled={state.saving || state.blocked || !options} onChange={(event) => { onChange('countryCode', event.target.value); onChange('regionCode', ''); onChange('cityCode', ''); }}><option value="">Select country</option>{(options?.countries ?? []).map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select>{state.fieldErrors.countryCode && <small role="alert">{state.fieldErrors.countryCode[0]}</small>}</label>
      <label className="saved-address-field"><span>Region/State</span><select value={state.draft.regionCode} disabled={state.saving || state.blocked || !country} onChange={(event) => { onChange('regionCode', event.target.value); onChange('cityCode', ''); }}><option value="">Select region/state</option>{(country?.regions ?? []).map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select>{state.fieldErrors.regionCode && <small role="alert">{state.fieldErrors.regionCode[0]}</small>}</label>
      <label className="saved-address-field"><span>City</span><select value={state.draft.cityCode} disabled={state.saving || state.blocked || !region} onChange={(event) => onChange('cityCode', event.target.value)}><option value="">Select city</option>{(region?.cities ?? []).map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select>{state.fieldErrors.cityCode && <small role="alert">{state.fieldErrors.cityCode[0]}</small>}</label>{input('postalCode', 'ZIP')}{input('email', 'Email')}{input('phone', 'Phone')}
    </div>}
    <div className="profile-address-actions"><button className="primary-button" type="submit" disabled={state.loading || state.saving || state.blocked || !dirty || !options}>{state.saving ? 'SAVING…' : 'SAVE ADDRESS'}</button>{(state.conflict || state.blocked) && <button className="text-link" type="button" onClick={onReload} disabled={state.loading || state.saving}>Reload this address</button>}</div>
  </form></section>;
}

export function SavedAddressesSection({ onDirtyChange }: { onDirtyChange: (dirty: boolean) => void }) {
  const navigate = useNavigate(); const { clearAuth } = useAuth(); const [options, setOptions] = useState<CheckoutOptions | null>(null); const [optionsError, setOptionsError] = useState(''); const [panels, setPanels] = useState<Record<SavedAddressType, PanelState>>({ billing: initialPanel(), shipping: initialPanel() }); const mounted = useRef(true);
  const dirty = useMemo(() => (['billing', 'shipping'] as SavedAddressType[]).some((type) => { const panel = panels[type]; return !panel.loading && !same(panel.draft, clone(panel.saved)); }), [panels]);
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);
  useEffect(() => () => { mounted.current = false; }, []);
  const handleAuthError = useCallback((error: unknown): boolean => { if (axios.isAxiosError(error) && error.response?.status === 401) { clearAuth(); navigate('/sign-in', { replace: true }); return true; } return false; }, [clearAuth, navigate]);
  const load = useCallback(async (type?: SavedAddressType): Promise<void> => {
    const controller = new AbortController(); const types = type ? [type] : ['billing', 'shipping'] as SavedAddressType[];
    setPanels((current) => Object.fromEntries(Object.entries(current).map(([key, panel]) => types.includes(key as SavedAddressType) ? [key, { ...panel, loading: true, error: '', notice: '' }] : [key, panel])) as Record<SavedAddressType, PanelState>);
    try {
      const [addressResponse, optionResponse] = await Promise.all([savedAddressApi.get(controller.signal), getCheckoutOptions(controller.signal)]);
      if (!mounted.current) return; setOptions(optionResponse); setOptionsError('');
      setPanels((current) => type ? { ...current, [type]: { ...initialPanel(), saved: addressResponse.data[type].address, draft: clone(addressResponse.data[type].address), revision: addressResponse.data[type].revision, loading: false } } : { billing: { ...initialPanel(), saved: addressResponse.data.billing.address, draft: clone(addressResponse.data.billing.address), revision: addressResponse.data.billing.revision, loading: false }, shipping: { ...initialPanel(), saved: addressResponse.data.shipping.address, draft: clone(addressResponse.data.shipping.address), revision: addressResponse.data.shipping.revision, loading: false } });
    } catch (error: unknown) { if (!mounted.current) return; if (handleAuthError(error)) return; if (axios.isAxiosError(error) && error.response?.status !== 401) { setPanels((current) => Object.fromEntries(Object.entries(current).map(([key, panel]) => types.includes(key as SavedAddressType) ? [key, { ...panel, loading: false, error: savedAddressError(error) }] : [key, panel])) as Record<SavedAddressType, PanelState>); } else setOptionsError('Unable to load saved addresses. Please try again.');
    } finally { controller.abort(); }
  }, [handleAuthError]);
  useEffect(() => { void load(); }, [load]);
  function update(type: SavedAddressType, key: keyof SavedAddress, value: string): void { setPanels((current) => ({ ...current, [type]: { ...current[type], draft: { ...current[type].draft, [key]: value }, fieldErrors: { ...current[type].fieldErrors, [key]: undefined }, error: '', notice: '' } })); }
  async function submit(type: SavedAddressType, event: FormEvent<HTMLFormElement>): Promise<void> { event.preventDefault(); const panel = panels[type]; if (panel.saving || panel.blocked || !options) return; const fieldErrors = validate(panel.draft, options); if (Object.keys(fieldErrors).length > 0) { setPanels((current) => ({ ...current, [type]: { ...current[type], fieldErrors } })); return; } setPanels((current) => ({ ...current, [type]: { ...current[type], saving: true, error: '', notice: '', fieldErrors: {} } })); try { const response = await savedAddressApi.save(type, panel.revision, normalized(panel.draft)); if (!mounted.current) return; setPanels((current) => ({ ...current, [type]: { ...current[type], saved: response.data.address, draft: { ...response.data.address }, revision: response.data.revision, saving: false, notice: response.message, blocked: false, conflict: false } })); } catch (error: unknown) { if (!mounted.current) return; if (handleAuthError(error)) return; const status = axios.isAxiosError(error) ? error.response?.status : undefined; setPanels((current) => ({ ...current, [type]: { ...current[type], saving: false, error: status === 409 ? savedAddressError(error) : status && status >= 500 ? savedAddressError(error) : savedAddressError(error), blocked: status === 409 || !status || status >= 500, conflict: status === 409 } })); } }
  if (optionsError) return <div className="profile-alert" role="alert"><p>{optionsError}</p><button className="text-link" type="button" onClick={() => void load()}>Retry</button></div>;
  return <div className="profile-integration-grid"><AddressPanel type="billing" state={panels.billing} options={options} onChange={(key, value) => update('billing', key, value)} onSubmit={(event) => void submit('billing', event)} onReload={() => void load('billing')} /><AddressPanel type="shipping" state={panels.shipping} options={options} onChange={(key, value) => update('shipping', key, value)} onSubmit={(event) => void submit('shipping', event)} onReload={() => void load('shipping')} /></div>;
}
