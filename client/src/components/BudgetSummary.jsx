import { formatUsd } from '@spm/shared/format';

/** "$96,512.75 of $250,000.00 (39%)" with a bar; red and full when over budget (F1-6, F1-7). */
export default function BudgetSummary({ project }) {
  const { budgetBaseline, budgetExecuted, budgetUsedPercent } = project;
  const over = budgetExecuted > budgetBaseline;
  const width = over ? 100 : Math.min(budgetUsedPercent ?? 0, 100);
  return (
    <div className="budget">
      <span className="budget-text">
        {formatUsd(budgetExecuted)} of {formatUsd(budgetBaseline)} ({budgetUsedPercent === null ? '-' : `${budgetUsedPercent}%`})
      </span>
      <div className="budget-bar" role="progressbar" aria-label="Budget used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={width}>
        <div className={over ? 'over' : ''} style={{ width: `${width}%` }} />
      </div>
      {over && <span className="over-text">Over budget by {formatUsd(budgetExecuted - budgetBaseline)}</span>}
    </div>
  );
}
