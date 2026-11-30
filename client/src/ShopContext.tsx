import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Cart, User } from '../../shared/types.js';
import { api, onUnauthorized } from './api.js';

const CATALOGUE_SEARCH_KEY = 'catalogueSearch';

interface ShopState {
  user: User | null | undefined;
  cart: Cart | null;
  catalogueSearch: string;
  loggedOut: boolean;
  setCart: (cart: Cart) => void;
  setCatalogueSearch: (search: string) => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const ShopContext = createContext<ShopState | null>(null);

function readStoredSearch(): string {
  try {
    return sessionStorage.getItem(CATALOGUE_SEARCH_KEY) ?? '';
  } catch {
    return '';
  }
}

function storeSearch(search: string): void {
  try {
    if (search) sessionStorage.setItem(CATALOGUE_SEARCH_KEY, search);
    else sessionStorage.removeItem(CATALOGUE_SEARCH_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [cart, setCart] = useState<Cart | null>(null);
  const [catalogueSearch, setSearchState] = useState(readStoredSearch);
  const [loggedOut, setLoggedOut] = useState(false);

  const setCatalogueSearch = useCallback((search: string) => {
    setSearchState(search);
    storeSearch(search);
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    setCart(null);
    setCatalogueSearch('');
  }, [setCatalogueSearch]);

  const startSession = useCallback(async (current: User) => {
    const loaded = await api.cart();
    setCart(loaded);
    setUser(current);
    setLoggedOut(false);
  }, []);

  useEffect(() => {
    onUnauthorized(signOut);
    api.session().then(({ user: current }) => (current ? startSession(current) : signOut()), signOut);
  }, [signOut, startSession]);

  const login = useCallback(
    async (email: string, password: string) => startSession(await api.login(email, password)),
    [startSession],
  );

  const logout = useCallback(async () => {
    await api.logout();
    setLoggedOut(true);
    signOut();
  }, [signOut]);

  const value = useMemo(
    () => ({ user, cart, catalogueSearch, loggedOut, setCart, setCatalogueSearch, login, logout }),
    [user, cart, catalogueSearch, loggedOut, setCatalogueSearch, login, logout],
  );
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopState {
  const state = useContext(ShopContext);
  if (!state) throw new Error('useShop must be used inside ShopProvider');
  return state;
}
