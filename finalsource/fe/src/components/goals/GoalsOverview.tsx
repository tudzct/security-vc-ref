import type { GoalsOverview as GoalsData } from '../../api/goals';
import { useGoals } from '../../hooks/useGoals';
import { TransactionIcon, type IconName } from '../transactions/TransactionIcon';

const amount = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
const date = (value: string) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
const icons: Record<string, IconName> = { Housing: 'balance', Food: 'food', Transportation: 'taxi', Entertainment: 'movie', Shopping: 'bag', Others: 'overview' };
function GoalCategoryIcon({ category }: { category: string }) {
  if (category === 'Housing') return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 21V6l8-3 8 3v15H4z M8 8h8 M8 12h8 M8 16h8 M12 3v18" /></svg>;
  return <TransactionIcon name={icons[category] ?? 'overview'} />;
}
function Adjust({ saving = false }: { saving?: boolean }) {
  return <button type="button" className="goals-adjust" disabled title="Adjustment is outside this viewing flow">{saving ? 'Adjust Goal' : 'Adjust'}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m4 16 12-12 4 4-12 12H4z M14 6l4 4 M3 22h18" /></svg></button>;
}
function SavingCard({ saving }: { saving: GoalsData['savingGoal'] }) {
  const ratio = saving && saving.target_amount > 0 ? Math.max(0, Math.min(1, saving.target_achieved / saving.target_amount)) : 0;
  const angle = Math.PI * (1 - ratio);
  return <section className="goals-saving goals-card" aria-labelledby="saving-heading">
    <div className="goals-saving-heading"><h2 id="saving-heading">Savings Goal</h2><button className="goals-period" type="button" disabled>{saving ? `${date(saving.start_date)} ~ ${date(saving.end_date)}` : 'This month'}<span aria-hidden="true">⌄</span></button></div>
    {saving ? <><div className="goals-saving-details"><div className="goals-figures"><div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M8 3h8v8a4 4 0 0 1-8 0V3z M8 5H4v3a4 4 0 0 0 4 4 M16 5h4v3a4 4 0 0 1-4 4 M12 15v5 M8 21h8"/></svg><div><span>Target Achieved</span><strong>{amount(saving.target_achieved)}</strong></div></div><div><TransactionIcon name="goals" /><div><span>This month Target</span><strong>{amount(saving.target_amount)}</strong></div></div></div><div className="goals-gauge"><svg viewBox="0 0 144 98" aria-hidden="true"><path d="M14 66a58 58 0 0 1 116 0" fill="none" stroke="#e8e8e8" strokeWidth="12" strokeLinecap="round"/><path d="M14 66a58 58 0 0 1 116 0" fill="none" stroke="#299d91" strokeWidth="12" strokeLinecap="round" pathLength="100" strokeDasharray={`${ratio * 100} 100`}/><line x1="72" y1="66" x2={72 + Math.cos(angle) * 40} y2={66 - Math.sin(angle) * 40} stroke="#299d91" strokeWidth="3"/><circle cx="72" cy="66" r="6" fill="#299d91"/><text x="7" y="91">0</text><text className="goals-gauge-value" x="72" y="92" textAnchor="middle">{new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(saving.target_achieved)}</text><text x="138" y="91" textAnchor="end">{new Intl.NumberFormat('en-US', { notation: 'compact' }).format(saving.target_amount)}</text></svg><p>Target vs Achievement</p></div></div><div className="goals-saving-action"><Adjust saving /></div></> : <p className="goals-no-saving">No savings goal for this month.</p>}
  </section>;
}
function SavingSummary() {
  return <section className="goals-summary goals-card" aria-labelledby="summary-heading"><div className="goals-summary-heading"><h2 id="summary-heading">Saving Summary</h2><button type="button" disabled className="goals-summary-period">Mar 2022 <span aria-hidden="true">⌄</span></button><div className="goals-chart-legend"><span><i />This month</span><span><i />Same period last month</span></div></div><div className="goals-chart" role="img" aria-label="Visual reference of this month and same period last month savings chart; historical data is outside this viewing flow" /></section>;
}
export function GoalsOverview({ refreshIndex = 0, onCreate }: { refreshIndex?: number; onCreate: () => void }) {
  const { goalsData, isLoading, error } = useGoals(refreshIndex);
  if (isLoading) return <div className="goals-state goals-card" role="status"><span className="transactions-spinner" aria-hidden="true" />Loading goals…</div>;
  if (error) return <div className="goals-state goals-card goals-error" role="alert">{error}</div>;
  if (!goalsData || (!goalsData.savingGoal && goalsData.expenseGoals.length === 0)) return <div className="goals-state goals-card"><p>You haven't set any goals yet. Please create your first goal!</p><button className="goals-adjust cursor-pointer" type="button" onClick={onCreate}>Create your first goal</button></div>;
  return <><div className="goals-top"><SavingCard saving={goalsData.savingGoal} /><SavingSummary /></div><h2 className="goals-category-title">Expenses Goals by Category</h2><div className="goals-category-grid">{goalsData.expenseGoals.map(goal => <article className="goals-category goals-card" key={goal.goal_id}><span className="goals-category-icon"><GoalCategoryIcon category={goal.category} /></span><div className="goals-category-description"><h3>{goal.category}</h3><strong>{amount(goal.target_amount)}</strong></div><Adjust /></article>)}</div></>;
}
