import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <section aria-labelledby="starter-heading" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 id="starter-heading" className="text-2xl font-semibold">
        Application baseline is ready
      </h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Approved use cases add feature pages, components and logic to this baseline.
      </p>
      <Link className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white" to="/preview">
        Review camera and microphone
      </Link>
    </section>
  );
}
