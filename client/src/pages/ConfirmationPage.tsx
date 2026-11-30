import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import type { Order } from '../../../shared/types.js';
import { api } from '../api.js';
import { OrderItems } from '../components/OrderItems.js';
import { Totals } from '../components/Totals.js';
import { usePageTitle } from '../usePageTitle.js';

export function ConfirmationPage() {
  usePageTitle('Order confirmation');
  const { orderNumber = '' } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null | undefined>(undefined);

  useEffect(() => {
    api.order(orderNumber).then(setOrder, () => setOrder(null));
  }, [orderNumber]);

  if (order === undefined) return null;

  return (
    <main className="main">
      <div className="card confirm">
        {order === null ? (
          <h1>Order not found</h1>
        ) : (
          <>
            <h1>Thank you for your order</h1>
            <p className="order-number" data-testid="order-number">Order #{order.number}</p>
            <h2 className="items-title">Items</h2>
            <OrderItems items={order.items} />
            <Totals totals={order} totalLabel="Total paid" totalTestId="total-paid" />
          </>
        )}
        <div className="actions">
          <button className="btn" type="button" onClick={() => navigate('/catalogue')}>Back to catalogue</button>
        </div>
      </div>
    </main>
  );
}
