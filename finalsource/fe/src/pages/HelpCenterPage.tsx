import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getHelpTopics, toHelpError, unicodeLength, type HelpTopic, type PopularQuestion } from '../api/help';
import { CliconAuthLayout } from '../components/layout/CliconAuthLayout';
import hero from '../assets/help/dec4d.png';
import searchIcon from '../assets/help/30460.svg';
import truck from '../assets/help/d3fc4.svg';
import lock from '../assets/help/27bd6.svg';
import payment from '../assets/help/b52e1.svg';
import user from '../assets/help/ff05f.svg';
import stack from '../assets/help/3a90b.svg';
import note from '../assets/help/a595d.svg';
import store from '../assets/help/5acb4.svg';
import support from '../assets/help/299bb.svg';

const shortcuts = [
  { label: 'Track Order', to: '/track-order', icon: truck },
  { label: 'Reset Password', to: '/forgot-password', icon: lock },
  { label: 'Payment Option', to: '/faqs?topic=payments', icon: payment },
  { label: 'User & Account', to: '/faqs?topic=account', icon: user },
  { label: 'Wishlist & Compare', to: '/faqs?topic=shopping', icon: stack },
  { label: 'Shipping & Billing', to: '/faqs?topic=delivery', icon: note },
  { label: 'Shopping Cart', to: '/faqs?topic=shopping', icon: payment },
] as const;

type LoadState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly topics: readonly HelpTopic[]; readonly popularQuestions: readonly PopularQuestion[] }
  | { readonly status: 'error'; readonly message: string };

export function HelpCenterPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [searchError, setSearchError] = useState('');
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  const load = useCallback(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });
    getHelpTopics(controller.signal)
      .then((response) => setState({ status: 'ready', topics: response.data.topics, popularQuestions: response.data.popularQuestions }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: 'error', message: toHelpError(error).message });
      });
    return () => controller.abort();
  }, []);

  useEffect(() => load(), [load]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = search.trim();
    if (q.length === 0) {
      setSearchError('Enter a question or keyword.');
      return;
    }
    if (unicodeLength(q) > 100) {
      setSearchError('Search must be 100 characters or fewer.');
      return;
    }
    setSearchError('');
    navigate(`/faqs?q=${encodeURIComponent(q)}`);
  };

  return (
    <CliconAuthLayout trail={[{ label: 'Home', to: '/' }, 'Customer Support']} mainClassName="help-main">
      <section className="help-hero">
        <div className="help-hero-copy">
          <span>HELP CENTER</span>
          <h1>How we can help you!</h1>
          <form onSubmit={submit} noValidate>
            <img src={searchIcon} alt="" />
            <label className="sr-only" htmlFor="help-search">Enter your question or keyword</label>
            <input id="help-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Enter your question or keyword" maxLength={200} aria-invalid={Boolean(searchError)} />
            <button type="submit">SEARCH</button>
          </form>
          <small>Do not enter passwords, payment details, or other sensitive information.</small>
          {searchError && <p className="help-search-error" role="alert">{searchError}</p>}
        </div>
        <img className="help-hero-image" src={hero} alt="Customer support representative using a laptop" />
      </section>

      <section className="help-assist">
        <h2>What can we assist you with today?</h2>
        <div className="help-shortcuts">
          {shortcuts.map((item, index) => <Link key={item.label} to={item.to} className={index === 0 ? 'active' : ''}><img src={item.icon} alt="" /><span>{item.label}</span></Link>)}
          <button type="button" disabled title="Seller features are not part of this project."><img src={store} alt="" /><span>Sell on Clicon</span><small>Seller features are not part of this project.</small></button>
        </div>
      </section>

      <section className="help-popular" aria-labelledby="popular-heading">
        <h2 id="popular-heading">Popular Questions</h2>
        {state.status === 'loading' && <p role="status">Loading help topics…</p>}
        {state.status === 'error' && <div className="help-state" role="alert"><p>{state.message}</p><button type="button" onClick={load}>RETRY</button></div>}
        {state.status === 'ready' && (
          <div className="popular-grid">
            {state.popularQuestions.map((question) => <Link key={question.id} to={`/faqs?question=${encodeURIComponent(question.id)}`}>• <span>{question.question}</span></Link>)}
          </div>
        )}
        {state.status === 'ready' && <div className="help-topic-links">{state.topics.map((topic) => <Link key={topic.id} to={`/faqs?topic=${topic.id}`}>{topic.name}</Link>)}</div>}
      </section>

      <section className="help-contact" id="support">
        <span>CONTACT US</span>
        <h2>Don’t find your answer.<br />Contact with us</h2>
        <article aria-disabled="true"><div><img src={support} alt="" /></div><section><h3>Send a support request</h3><p>The support form is visible on the FAQ page. Submission is available with UC-19.</p><Link to="/faqs#support">OPEN FAQ SUPPORT <span aria-hidden="true">→</span></Link></section></article>
      </section>
    </CliconAuthLayout>
  );
}
