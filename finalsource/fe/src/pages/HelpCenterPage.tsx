import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getHelpTopics, PopularQuestion, HelpTopic } from '../api/help';
import heroImage from '../assets/clicon/help-center.jpg';

const shortcuts = [
  ['Track Order', '/track-order', '🚚'], ['Reset Password', '/forgot-password', '▣'], ['Payment Option', '/faqs?topic=payments', '▤'], ['User & Account', '/faqs?topic=account', '♙'],
  ['Wishlist & Compare', '/faqs?topic=shopping', '◇'], ['Shipping & Billing', '/faqs?topic=delivery', '▤'], ['Shopping Cart', '/faqs?topic=shopping', '▤'],
];

export function HelpCenterPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [topics, setTopics] = useState<HelpTopic[]>([]);
  const [popular, setPopular] = useState<PopularQuestion[]>([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true); setError(false);
    const controller = new AbortController();
    getHelpTopics(controller.signal).then((data) => { setTopics(data.topics); setPopular(data.popularQuestions); }).catch((reason: unknown) => { if (!(reason instanceof DOMException && reason.name === 'AbortError')) setError(true); }).finally(() => setLoading(false));
    return () => controller.abort();
  };
  useEffect(load, []);

  function submit(event: FormEvent) { event.preventDefault(); const value = query.trim(); navigate(`/faqs${value ? `?q=${encodeURIComponent(value)}` : ''}`); }
  const topicName = new Map(topics.map((topic) => [topic.id, topic.name]));

  return <main className="help-page">
    <div className="breadcrumb-bar"><div className="site-width breadcrumb-content"><span>⌂</span><span>Home</span><span>›</span><span aria-current="page">Customer Support</span></div></div>
    {error && <div className="help-inline-alert site-width" role="alert">Help content is temporarily unavailable. Please try again later. <button type="button" onClick={load}>Retry</button></div>}
    <section className="help-hero"><div className="site-width help-hero-inner"><div className="help-hero-copy"><span className="help-kicker">HELP CENTER</span><h1>How we can help you!</h1><form className="help-search" onSubmit={submit}><span aria-hidden>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Enter your question or keyword" aria-label="Search help" /><button type="submit">SEARCH</button></form></div><img src={heroImage} alt="Customer support representative" /></div></section>
    <section className="help-shortcuts"><div className="site-width"><h2>What can we assist you with today?</h2><div className="shortcut-grid">{shortcuts.map(([label, href, icon]) => <Link className="shortcut-card" key={label} to={href}><span>{icon}</span>{label}</Link>)}<button className="shortcut-card shortcut-disabled" type="button" disabled title="Seller features are not part of this project."><span>▥</span>Sell on Clicon<small>Seller features are not part of this project.</small></button></div></div></section>
    <section className="popular-section"><div className="site-width"><h2>Popular Topics</h2>{loading ? <p className="help-muted">Loading help topics…</p> : <div className="popular-grid">{popular.map((item) => <Link key={item.id} to={`/faqs?question=${item.id}`}><span>•</span>{item.question}<small>{topicName.get(item.id) ?? ''}</small></Link>)}</div>}</div></section>
    <section className="contact-section" id="support"><div className="site-width"><Link className="contact-kicker" to="/faqs#support">CONTACT US</Link><h2>Don’t find your answer.<br />Send a support request</h2><div className="contact-grid"><div className="contact-card contact-blue"><span className="contact-icon">♧</span><div><h3>Call us now</h3><p>Phone support is not configured for this project.</p><button type="button" disabled>CALL NOW →</button></div></div><div className="contact-card contact-green"><span className="contact-icon">☏</span><div><h3>Send a support request</h3><p>Use the support form on the FAQ page.</p><Link to="/faqs#support">CONTACT US →</Link></div></div></div></div></section>
  </main>;
}
