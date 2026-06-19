import { create } from "zustand";

//Models
import type { StockEntry } from "../models/StockEntry";

interface StockEntryState {
    stockEntries: StockEntry[];
    loading: boolean;
    setStockEntries: (entries: StockEntry[]) => void;
    setLoading: (loading: boolean) => void;
}

const useStockEntryStore = create<StockEntryState>((set) => ({
    stockEntries: [],
    loading: false,
    setStockEntries: (stockEntries) => set({ stockEntries }),
    setLoading: (loading) => set({ loading })
}))

export default useStockEntryStore;