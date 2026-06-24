import { useCallback } from "react";

//Services
import { getCustomers } from "../services/customerService";

//Store
import useCustomerStore from "../store/useCustomerStore";

export function useFetchCustomers() {
    const { setCustomers, setLoading } = useCustomerStore();

    return useCallback(async () => {
        setLoading(true);
        try {
            const data = await getCustomers();
            setCustomers(data);
        } finally {
            setLoading(false);
        }
    }, [setCustomers, setLoading]);
}