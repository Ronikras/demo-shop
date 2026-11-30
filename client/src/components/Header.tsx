import { Link } from 'react-router';
import { useShop } from '../ShopContext.js';

export function Header() {
  const { user, cart, logout } = useShop();
  return (
    <header className="hdr">
      <nav className="hdr-in" aria-label="Main">
        <Link className="logo" to="/catalogue">
          Demo Shop
        </Link>
        <div className="hdr-r">
          <Link className="cartlink" to="/cart">
            Cart <span className="badge" data-testid="cart-badge">{cart?.itemCount ?? 0}</span>
          </Link>
          <span className="user" data-testid="user-email">
            {user?.email}
          </span>
          <button className="btn btn-sec" type="button" onClick={logout}>
            Log out
          </button>
        </div>
      </nav>
    </header>
  );
}
