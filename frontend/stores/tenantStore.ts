import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface TenantState {
  tenantId: string | null;
  setTenantId: (id: string) => void;
  clearTenantId: () => void;
}

export const useTenantStore = create<TenantState>()(
  persist(
    (set) => ({
      tenantId: null,
      setTenantId: (id) => set({ tenantId: id }),
      clearTenantId: () => set({ tenantId: null }),
    }),
    {
      name: 'tenant-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
