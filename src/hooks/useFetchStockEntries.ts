import { useCallback } from "react";

//Services
import { getStockEntries } from "../services/stockEntryService";

//Store
import useStockEntryStore from "../store/useStockEntryStore";

export function useFetchStockEntries() {
    const { setStockEntries, setLoading } = useStockEntryStore();

    return useCallback(async (from?: Date, to?: Date) => {
        setLoading(true);
        try {
            const data = await getStockEntries(from, to);
            setStockEntries(data);
        } finally {
            setLoading(false);
        }
    }, [setStockEntries, setLoading]);
}