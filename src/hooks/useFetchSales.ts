import { useCallback } from "react";

//Services
import { getSales } from "../services/saleService";

//Store
import useSaleStore from "../store/useSaleStore";

export function useFetchSales() {
    const { setSales, setLoading } = useSaleStore();

    return useCallback(async (from?: Date, to?: Date) => {
        setLoading(true);
        try {
            const data = await getSales(from, to);
            setSales(data);
        } finally {
            setLoading(false);
        }
    }, [setSales, setLoading]);
}