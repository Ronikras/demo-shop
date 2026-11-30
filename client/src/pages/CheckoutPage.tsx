import { useRef } from 'react';
import { Navigate, useNavigate } from 'react-router';
import type { ShippingDetails } from '../../../shared/types.js';
import { api } from '../api.js';
import { OrderItems } from '../components/OrderItems.js';
import { ShippingForm } from '../components/ShippingForm.js';
import { Totals } from '../components/Totals.js';
import { useShop } from '../ShopContext.js';
import { usePageTitle } from '../usePageTitle.js';

export function CheckoutPage() {
  usePageTitle('Checkout');
  const { cart, setCart } = useShop();
  const navigate = useNavigate();
  const placed = useRef(false);

  if (!cart) return null;
  if (cart.items.length === 0 && !placed.current) return <Navigate to="/cart" replace />;

  const placeOrder = async (details: ShippingDetails) => {
    const order = await api.placeOrder(details);
    placed.current = true;
    setCart(await api.cart());
    navigate(`/confirmation/${order.number}`, { replace: true });
  };

  return (
    <main className="main">
      <h1>Checkout</h1>
      <div className="cols">
        <div className="cols-main card">
          <ShippingForm onSubmit={placeOrder} />
        </div>
        <aside className="cols-side card" aria-label="Order summary">
          <h2 className="summary-title">Order summary</h2>
          <OrderItems items={cart.items} />
          <Totals totals={cart} />
        </aside>
      </div>
    </main>
  );
}
