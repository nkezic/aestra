import { create } from "zustand";

//Models
import type { Customer } from "../models/Customer";

interface CustomerState {
    customers: Customer[];
    loading: boolean;
    setCustomers: (customers: Customer[]) => void;
    setLoading: (loading: boolean) => void;
}

const useCustomerStore = create<CustomerState>((set) => ({
    customers: [],
    loading: false,
    setCustomers: (customers) => set({ customers }),
    setLoading: (loading) => set({ loading }),
}));

export default useCustomerStore;