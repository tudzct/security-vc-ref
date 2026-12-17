import { useState, type FormEvent } from 'react';
import { validHistoryDate, type HistoryFilters as Filters } from '../../api/browsingHistory';

const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const monthTitle = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' });
const display = (date: string) => validHistoryDate(date) ? date.split('-').reverse().join('/') : date;
const icon = (name: string) => <img alt="" width={20} height={20} src={`/design/uc014/${name}.svg`} />;

export function HistoryFilters({ filters, onApply }: { filters: Filters; onApply: (filters: Filters) => void }) {
  const [search, setSearch] = useState(filters.q);
  const [dateText, setDateText] = useState(() => display(filters.date));
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => {
    const date = validHistoryDate(filters.date) ? new Date(`${filters.date}T00:00:00Z`) : new Date();
    date.setUTCDate(1);
    date.setUTCHours(0, 0, 0, 0);
    return date;
  });
  const [searchInvalid, setSearchInvalid] = useState(false);
  const [dateInvalid, setDateInvalid] = useState(false);
  const nextMonth = new Date(month);
  nextMonth.setUTCMonth(nextMonth.getUTCMonth() + 1);
  nextMonth.setUTCDate(0);
  const days = Array.from({ length: nextMonth.getUTCDate() }, (_, index) => {
    const day = new Date(month);
    day.setUTCDate(index + 1);
    return day.toISOString().slice(0, 10);
  });

  function changeMonth(by: number) {
    const target = new Date(month);
    target.setUTCMonth(target.getUTCMonth() + by);
    if (target.getUTCFullYear() >= 1 && target.getUTCFullYear() <= 9999) setMonth(target);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = search.trim();
    if (Array.from(q).length > 100) {
      setSearchInvalid(true);
      return;
    }
    setSearchInvalid(false);
    onApply({ q, date: filters.date });
  }

  function changeDate(input: string) {
    setDateText(input);
    if (!input) {
      setDateInvalid(false);
      if (filters.date) onApply({ ...filters, date: '' });
      return;
    }
    const iso = input.split('/').reverse().join('-');
    const valid = /^\d{2}\/\d{2}\/\d{4}$/.test(input) && validHistoryDate(iso);
    setDateInvalid(!valid);
    if (valid) onApply({ ...filters, date: iso });
  }

  return <div className="mb-1">
    <div className="flex flex-wrap items-start gap-3">
      <form onSubmit={submit} className="w-full sm:max-w-[424px]">
        <div className="flex h-11 items-center gap-2 rounded-sm border border-[#e4e7e9] px-3">
          <button type="submit" aria-label="Search in browsing history" className="shrink-0">{icon('search')}</button>
          <input className="h-full min-w-0 flex-1 text-sm outline-[#fa8232]" type="search"
            value={search} onChange={event => { setSearch(event.target.value); setSearchInvalid(false); }}
            aria-label="Search term" aria-invalid={searchInvalid} placeholder="Search in browsing history" />
        </div>
        {searchInvalid && <p role="alert" className="text-sm text-red-700">Enter at most 100 characters.</p>}
      </form>
      <div className="relative w-full sm:max-w-[312px]" onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }}>
        <div className="flex h-11 items-center gap-2 rounded-sm border border-[#e4e7e9] px-3">
          <button type="button" aria-label="Choose date" aria-expanded={open} onClick={() => setOpen(!open)} className="shrink-0">{icon('calendar')}</button>
          <input className="h-full min-w-0 flex-1 text-sm outline-[#fa8232]" inputMode="numeric"
            aria-label="View date, DD/MM/YYYY" aria-invalid={dateInvalid} value={dateText}
            placeholder="DD/MM/YYYY" onChange={event => changeDate(event.target.value)} />
        </div>
        {dateInvalid && <p role="alert" className="text-sm text-red-700">Enter a valid date in DD/MM/YYYY.</p>}
        {open && <div className="absolute z-10 mt-1 w-full rounded-[4px] border border-[#e4e7e9] bg-white p-4 shadow-lg" aria-label="Calendar">
          <div className="mb-3 flex items-center justify-between">
            <button type="button" aria-label="Previous month" onClick={() => changeMonth(-1)}>{icon('previous')}</button>
            <p className="text-sm font-medium">{monthTitle.format(month)}</p>
            <button type="button" aria-label="Next month" onClick={() => changeMonth(1)}>{icon('next')}</button>
          </div>
          <div className="grid grid-cols-7 gap-y-1 text-center text-sm">
            {weekdays.map(day => <span key={day} className="py-2 text-[#5f6c72]">{day}</span>)}
            {Array.from({ length: month.getUTCDay() }, (_, index) => <span key={`blank-${index}`} />)}
            {days.map(date => <button type="button" key={date} aria-label={display(date)} aria-pressed={filters.date === date}
              className="aspect-square rounded-full hover:bg-[#fff3eb] aria-pressed:bg-[#fa8232] aria-pressed:text-white"
              onClick={() => { setOpen(false); changeDate(display(date)); }}>{Number(date.slice(-2))}</button>)}
          </div>
        </div>}
      </div>
    </div>
    <div className="mt-1 flex items-center gap-3 text-xs text-[#5f6c72]">
      <span>Dates shown in UTC</span>
      {(filters.q || filters.date) && <button type="button" className="font-semibold text-[#1b6392] underline"
        onClick={() => { setSearch(''); setDateText(''); setDateInvalid(false); setSearchInvalid(false); setOpen(false); onApply({ q: '', date: '' }); }}>Clear filters</button>}
    </div>
  </div>;
}
