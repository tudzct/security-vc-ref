export function SupportSlot() {
  return <aside id="support" className="scroll-mt-8 rounded border border-[#f7e99d] bg-[#fff9df] p-8 font-public-sans lg:p-10" aria-labelledby="support-title">
    <p className="mb-3 inline-block rounded-sm bg-[#ebc80c] px-3 py-1 text-sm font-semibold text-[#191c1f]">CONTACT US</p>
    <h2 id="support-title" className="text-2xl font-semibold text-[#191c1f]">Don&apos;t find your answer?</h2>
    <p className="mt-3 text-sm leading-6 text-[#5f6c72]">Support submission is not available in this feature yet.</p>
    <fieldset disabled className="mt-6 space-y-4 opacity-70">
      <label className="block text-sm font-medium text-[#191c1f]">Email address<input className="mt-2 h-11 w-full rounded-sm border border-[#e4e7e9] bg-white px-3" type="email" placeholder="Email address" /></label>
      <label className="block text-sm font-medium text-[#191c1f]">Subject<input className="mt-2 h-11 w-full rounded-sm border border-[#e4e7e9] bg-white px-3" placeholder="How can we help?" /></label>
      <label className="block text-sm font-medium text-[#191c1f]">Message<textarea className="mt-2 min-h-28 w-full rounded-sm border border-[#e4e7e9] bg-white p-3" placeholder="Describe your question" /></label>
      <button className="rounded-sm bg-[#fa8232] px-6 py-3 font-bold text-white" type="button">SEND MESSAGE</button>
    </fieldset>
  </aside>;
}
