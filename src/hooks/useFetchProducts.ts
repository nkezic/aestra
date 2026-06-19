import { useCallback } from "react";

//Services
import { getProducts } from "../services/productService";

//Store
import useProductStore from "../store/useProductStore";

export function useFetchProducts() {
    const { setProducts, setLoading } = useProductStore();

    return useCallback(async () => {
        setLoading(true);
        try {
            const data = await getProducts();
            setProducts(data);
        } finally {
            setLoading(false);
        }
    }, [setProducts, setLoading]);
}