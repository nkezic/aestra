import { create } from "zustand";

//Models
import { Sale } from "../models/Sale";

interface SaleState {
    sales: Sale[];
    loading: boolean;
    setSales: (sales: Sale[]) => void;
    setLoading: (loading: boolean) => void;
}

const useSaleStore = create<SaleState>((set) => ({
    sales: [],
    loading: false,
    setSales: (sales) => set({ sales }),
    setLoading: (loading) => set({ loading }),
}));

export default useSaleStore;