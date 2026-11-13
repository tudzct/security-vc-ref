import type { CheckoutOptions } from '../../api/checkout';

export interface AddressDraft {
  firstName: string;
  lastName: string;
  company: string;
  addressLine: string;
  countryCode: string;
  regionCode: string;
  cityCode: string;
  postalCode: string;
}

interface AddressFieldsProps {
  readonly legend?: string;
  readonly prefix: 'billingAddress' | 'shippingAddress';
  readonly value: AddressDraft;
  readonly options?: CheckoutOptions;
  readonly errors: Record<string, string[]>;
  readonly disabled: boolean;
  readonly onChange: (next: AddressDraft) => void;
}

export function AddressFields({ legend, prefix, value, options, errors, disabled, onChange }: AddressFieldsProps) {
  const country = options?.countries.find((item) => item.code === value.countryCode);
  const region = country?.regions.find((item) => item.code === value.regionCode);
  const update = (field: keyof AddressDraft, nextValue: string) => {
    if (field === 'countryCode') onChange({ ...value, countryCode: nextValue, regionCode: '', cityCode: '' });
    else if (field === 'regionCode') onChange({ ...value, regionCode: nextValue, cityCode: '' });
    else onChange({ ...value, [field]: nextValue });
  };

  return <fieldset className="min-w-0" disabled={disabled}>
    {legend && <legend className="mb-4 text-lg font-medium">{legend}</legend>}
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Field className="lg:col-span-1" error={errors[`${prefix}.firstName`]} id={`${prefix}-firstName`} label="First name">
        <input autoComplete={prefix === 'billingAddress' ? 'given-name' : 'shipping given-name'} id={`${prefix}-firstName`} value={value.firstName} onChange={(event) => update('firstName', event.target.value)} className={controlClass(errors[`${prefix}.firstName`])}/>
      </Field>
      <Field className="lg:col-span-1" error={errors[`${prefix}.lastName`]} id={`${prefix}-lastName`} label="Last name">
        <input autoComplete={prefix === 'billingAddress' ? 'family-name' : 'shipping family-name'} id={`${prefix}-lastName`} value={value.lastName} onChange={(event) => update('lastName', event.target.value)} className={controlClass(errors[`${prefix}.lastName`])}/>
      </Field>
      <Field className="md:col-span-2 lg:col-span-2" error={errors[`${prefix}.company`]} id={`${prefix}-company`} label={<>Company Name <span className="text-[#929fa5]">(Optional)</span></>}>
        <input autoComplete="organization" id={`${prefix}-company`} value={value.company} onChange={(event) => update('company', event.target.value)} className={controlClass(errors[`${prefix}.company`])}/>
      </Field>
      <Field className="md:col-span-2 lg:col-span-4" error={errors[`${prefix}.addressLine`]} id={`${prefix}-addressLine`} label="Address">
        <input autoComplete={prefix === 'billingAddress' ? 'street-address' : 'shipping street-address'} id={`${prefix}-addressLine`} value={value.addressLine} onChange={(event) => update('addressLine', event.target.value)} className={controlClass(errors[`${prefix}.addressLine`])}/>
      </Field>
      <Field error={errors[`${prefix}.countryCode`]} id={`${prefix}-countryCode`} label="Country">
        <select id={`${prefix}-countryCode`} value={value.countryCode} onChange={(event) => update('countryCode', event.target.value)} className={controlClass(errors[`${prefix}.countryCode`])}><option value="">Select…</option>{options?.countries.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select>
      </Field>
      <Field error={errors[`${prefix}.regionCode`]} id={`${prefix}-regionCode`} label="Region/State">
        <select id={`${prefix}-regionCode`} value={value.regionCode} onChange={(event) => update('regionCode', event.target.value)} className={controlClass(errors[`${prefix}.regionCode`])}><option value="">Select…</option>{country?.regions.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select>
      </Field>
      <Field error={errors[`${prefix}.cityCode`]} id={`${prefix}-cityCode`} label="City">
        <select id={`${prefix}-cityCode`} value={value.cityCode} onChange={(event) => update('cityCode', event.target.value)} className={controlClass(errors[`${prefix}.cityCode`])}><option value="">Select…</option>{region?.cities.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select>
      </Field>
      <Field error={errors[`${prefix}.postalCode`]} id={`${prefix}-postalCode`} label="Zip Code">
        <input autoComplete={prefix === 'billingAddress' ? 'postal-code' : 'shipping postal-code'} inputMode="numeric" id={`${prefix}-postalCode`} value={value.postalCode} onChange={(event) => update('postalCode', event.target.value)} className={controlClass(errors[`${prefix}.postalCode`])}/>
      </Field>
    </div>
  </fieldset>;
}

function Field({ id, label, error, className, children }: { readonly id: string; readonly label: React.ReactNode; readonly error?: string[]; readonly className?: string; readonly children: React.ReactNode }) {
  return <div className={className}><label htmlFor={id} className="mb-2 block text-sm text-[#191c1f]">{label}</label>{children}{error?.[0] && <p className="mt-1 text-xs text-[#b42318]" id={`${id}-error`}>{error[0]}</p>}</div>;
}
function controlClass(error?: string[]): string { return `h-11 w-full rounded-sm border bg-white px-3 text-sm outline-none ${error ? 'border-[#b42318]' : 'border-[#e4e7e9]'} focus:border-[#fa8232] disabled:bg-[#f2f4f5]`; }
