import { create } from "zustand";

//Models
import type { Product } from "../models/Product";

interface ProductState {
    products: Product[];
    loading: boolean;
    setProducts: (products: Product[]) => void;
    setLoading: (loading: boolean) => void;
}

const useProductStore = create<ProductState>((set) => ({
    products: [],
    loading: false,
    setProducts: (products) => set({ products }),
    setLoading: (loading) => set({ loading })
}));

export default useProductStore;