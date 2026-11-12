import type { LabelValue } from '../../api/catalog';

export type InformationTab = 'description' | 'additional' | 'specification';

interface Props {
  readonly activeTab: InformationTab;
  readonly description: string[];
  readonly features: string[];
  readonly shippingInformation: LabelValue[];
  readonly additionalInformation: LabelValue[];
  readonly specifications: LabelValue[];
  readonly onTab: (tab: InformationTab) => void;
}

export function ProductInformationTabs(props: Props) {
  const tabs: Array<{ id: InformationTab; label: string }> = [
    { id: 'description', label: 'Description' },
    { id: 'additional', label: 'Additional information' },
    { id: 'specification', label: 'Specification' },
  ];
  return <section className="mt-20 overflow-hidden rounded border border-[#e4e7e9] bg-white">
    <div className="flex h-14 items-center justify-center border-b border-[#e4e7e9]" role="tablist" aria-label="Product information">
      {tabs.map((tab) => <button key={tab.id} type="button" role="tab" aria-selected={props.activeTab === tab.id} onClick={() => props.onTab(tab.id)} className={`h-full px-6 text-sm font-medium uppercase ${props.activeTab === tab.id ? 'border-b-[3px] border-[#fa8232] text-[#191c1f]' : 'text-[#5f6c72]'}`}>{tab.label}</button>)}
      <button type="button" role="tab" aria-selected="false" disabled title="Reviews are available in a separate use case" className="h-full cursor-not-allowed px-6 text-sm font-medium uppercase text-[#929fa5]">Review</button>
    </div>
    <div className="p-10">
      {props.activeTab === 'description' && <div className="grid gap-8 lg:grid-cols-[2fr_1fr_1fr]">
        <div><h2 className="mb-3 font-semibold">Description</h2>{props.description.length ? props.description.map((text) => <p key={text} className="mb-3 text-sm leading-5 text-[#5f6c72]">{text}</p>) : <p className="text-sm text-[#5f6c72]">No description available.</p>}</div>
        <div><h2 className="mb-4 font-semibold">Feature</h2><ul className="space-y-3 text-sm">{props.features.length ? props.features.map((feature) => <li key={feature} className="flex gap-2"><span aria-hidden className="text-[#fa8232]">◇</span>{feature}</li>) : <li>No feature information available.</li>}</ul></div>
        <div className="border-l border-[#e4e7e9] pl-6"><h2 className="mb-4 font-semibold">Shipping Information</h2><LabelRows rows={props.shippingInformation} empty="No shipping information available." /></div>
      </div>}
      {props.activeTab === 'additional' && <div><h2 className="mb-5 font-semibold">Additional information</h2><LabelRows rows={props.additionalInformation} empty="No additional information available." /></div>}
      {props.activeTab === 'specification' && <div><h2 className="mb-5 font-semibold">Specification</h2><LabelRows rows={props.specifications} empty="No specifications available." /></div>}
    </div>
  </section>;
}

function LabelRows({ rows, empty }: { readonly rows: LabelValue[]; readonly empty: string }) {
  if (rows.length === 0) return <p className="text-sm text-[#5f6c72]">{empty}</p>;
  return <dl className="space-y-3 text-sm">{rows.map((row) => <div key={`${row.label}-${row.value}`} className="grid grid-cols-[minmax(120px,auto)_1fr] gap-2"><dt className="font-medium text-[#191c1f]">{row.label}:</dt><dd className="text-[#5f6c72]">{row.value}</dd></div>)}</dl>;
}
