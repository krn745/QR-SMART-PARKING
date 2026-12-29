import { useContext } from 'react';
import { AppContext } from '@/context/AppContext';

export function useSmartPark() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useSmartPark must be used inside AppProvider');
  }
  return ctx;
}
