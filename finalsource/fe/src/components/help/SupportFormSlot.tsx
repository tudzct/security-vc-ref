export function SupportFormSlot() {
  return (
    <aside className="faq-support" id="support" aria-labelledby="faq-support-title">
      <h2 id="faq-support-title">Don’t find your answer? Ask for support.</h2>
      <p>Support-request submission belongs to UC-19 and is not available in this UC-18 build.</p>
      <label>Email address<input type="email" placeholder="Email address" disabled /></label>
      <label>Subject<input type="text" placeholder="Subject" disabled /></label>
      <label>Message (Optional)<textarea placeholder="Message (Optional)" disabled /></label>
      <button type="button" disabled>SEND A SUPPORT REQUEST <span aria-hidden="true">→</span></button>
    </aside>
  );
}
