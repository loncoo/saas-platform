import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface TenantState {
  tenantId: string | null;
  setTenantId: (id: string) => void;
  clearTenantId: () => void;
}

export const useTenantStore = create<TenantState>()(
  persist(
    (set) => ({
      tenantId: 'tenant-001', // Default for dev/testing
      setTenantId: (id) => set({ tenantId: id }),
      clearTenantId: () => set({ tenantId: null }),
    }),
    {
      name: 'tenant-storage',
    }
  )
);
