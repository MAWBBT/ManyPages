import React, { createContext, useContext } from 'react';
import { salonStore } from './salonStore';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  return <StoreContext.Provider value={salonStore}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used within StoreProvider');
  return store;
}

