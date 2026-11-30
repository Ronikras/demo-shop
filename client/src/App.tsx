import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { ProtectedLayout } from './components/ProtectedLayout.js';
import { CartPage } from './pages/CartPage.js';
import { CataloguePage } from './pages/CataloguePage.js';
import { CheckoutPage } from './pages/CheckoutPage.js';
import { ConfirmationPage } from './pages/ConfirmationPage.js';
import { LoginPage } from './pages/LoginPage.js';
import { ShopProvider } from './ShopContext.js';

export function App() {
  return (
    <BrowserRouter useTransitions={false}>
      <ShopProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedLayout />}>
            <Route path="/catalogue" element={<CataloguePage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/confirmation/:orderNumber" element={<ConfirmationPage />} />
            <Route path="*" element={<Navigate to="/catalogue" replace />} />
          </Route>
        </Routes>
      </ShopProvider>
    </BrowserRouter>
  );
}
