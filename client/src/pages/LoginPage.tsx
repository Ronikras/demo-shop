import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { ApiRequestError } from '../api.js';
import { useShop } from '../ShopContext.js';
import { usePageTitle } from '../usePageTitle.js';

function redirectTarget(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  return typeof from === 'string' && from.startsWith('/') && from !== '/login' ? from : '/catalogue';
}

export function LoginPage() {
  usePageTitle('Log in');
  const { user, login } = useShop();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const target = redirectTarget(location.state);

  if (user === undefined) return null;
  if (user) return <Navigate to={target} replace />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await login(email, password);
      navigate(target, { replace: true });
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'Something went wrong');
    }
  };

  return (
    <div className="page">
      <main className="center">
        <p className="brand">Demo Shop</p>
        <div className="card">
          <h1 className="login-title">Log in</h1>
          {error && (
            <div role="alert" className="alert">
              {error}
            </div>
          )}
          <form aria-label="Log in" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">E-mail</label>
              <input id="email" name="email" type="email" autoComplete="username" value={email}
                onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" autoComplete="current-password" value={password}
                onChange={(e) => setPassword(e.target.value)} />
            </div>
            <button className="btn btn-full" type="submit">
              Log in
            </button>
          </form>
        </div>
        <p className="hint login-hint">Test accounts: alice@demo.shop, bob@demo.shop. Password: password123</p>
      </main>
    </div>
  );
}
