import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import type { Cart } from '../../../shared/types.js';
import { api } from '../api.js';
import { CartRow } from '../components/CartRow.js';
import { DiscountForm } from '../components/DiscountForm.js';
import { Totals } from '../components/Totals.js';
import { useShop } from '../ShopContext.js';
import { usePageTitle } from '../usePageTitle.js';

export function CartPage() {
  usePageTitle('Cart');
  const { cart: sharedCart, setCart: setSharedCart, catalogueSearch } = useShop();
  const [cart, setCart] = useState(sharedCart);
  const navigate = useNavigate();

  const updateCart = useCallback(
    (next: Cart) => {
      setCart(next);
      setSharedCart(next);
    },
    [setSharedCart],
  );

  useEffect(() => {
    api.cart().then(updateCart, () => undefined);
  }, [updateCart]);

  if (!cart) return null;

  if (cart.items.length === 0) {
    return (
      <main className="main">
        <h1>Your cart</h1>
        <div className="card empty">
          <p data-testid="empty-cart">Your cart is empty</p>
          <p className="empty-link">
            <Link className="lnk" to={`/catalogue${catalogueSearch}`}>Go to catalogue</Link>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="main">
      <h1>Your cart</h1>
      <div className="cols">
        <div className="cols-main">
          <div className="scroll">
            <table>
              <caption className="sr">Cart items</caption>
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col" className="num">Unit price</th>
                  <th scope="col">Quantity (1–10)</th>
                  <th scope="col" className="num">Line total</th>
                  <th scope="col"><span className="sr">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {cart.items.map((line) => (
                  <CartRow key={line.productId} line={line} onCartChange={updateCart} onRemove={setCart} />
                ))}
              </tbody>
            </table>
          </div>
          <p className="continue">
            <Link className="lnk" to={`/catalogue${catalogueSearch}`}>Continue shopping</Link>
          </p>
        </div>
        <aside className="cols-side card" aria-label="Order summary">
          <h2 className="summary-title">Summary</h2>
          <DiscountForm onCartChange={updateCart} />
          <Totals totals={cart} />
          <div className="actions">
            <button className="btn btn-full" type="button" onClick={() => navigate('/checkout')}>Checkout</button>
          </div>
        </aside>
      </div>
    </main>
  );
}
