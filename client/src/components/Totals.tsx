import { formatCents } from '../../../shared/money.js';
import type { Totals as TotalsData } from '../../../shared/types.js';

interface TotalsProps {
  totals: TotalsData;
  totalLabel?: string;
  totalTestId?: string;
}

export function Totals({ totals, totalLabel = 'Total', totalTestId = 'total' }: TotalsProps) {
  const { discount } = totals;
  const discountLabel = discount ? `Discount (${discount.code} −${discount.percent} %)` : 'Discount';
  return (
    <dl>
      <div className="row">
        <dt>Subtotal</dt>
        <dd data-testid="subtotal">{formatCents(totals.subtotalCents)}</dd>
      </div>
      <div className="row">
        <dt>{discountLabel}</dt>
        <dd data-testid="discount">{formatCents(-totals.discountCents)}</dd>
      </div>
      <div className="row total">
        <dt>{totalLabel}</dt>
        <dd data-testid={totalTestId}>{formatCents(totals.totalCents)}</dd>
      </div>
    </dl>
  );
}
