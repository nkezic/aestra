import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

//Services
import { addProduct, deleteProduct, updateProduct } from "../../../services/productService";

//Store
import useProductStore from "../../../store/useProductStore";

//Hooks
import { useFetchProducts } from "../../../hooks/useFetchProducts";

//Helpers
import { formatPrice } from "../../../helpers/formatters";

//Models
import type { Product, ProductInput } from "../../../models/Product";

//Components
import ConfirmDialog from "../../../components/modals/ConfirmDialog";
import ProductModal from "../../../components/modals/ProductModal";
import ProductsList from "../../../components/custom/ProductsList/ProductsList";
import Loader from "../../../components/custom/Loader/Loader";
import EmptyState from "../../../components/custom/EmptyState/EmptyState";

//Material-UI
import { Box, Button, Chip, InputAdornment, TextField, Typography } from "@mui/material";
import {
    Add as AddIcon,
    Search as SearchIcon,
    SearchOff as SearchOffIcon,
    Close as CloseIcon,
    Inventory2 as Inventory2Icon,
    Layers as LayersIcon,
    EuroSymbol as EuroSymbolIcon,
    ArrowUpward as ArrowUpwardIcon,
    ArrowDownward as ArrowDownwardIcon
} from "@mui/icons-material";

import "./ProductsPage.css";

type SortKey = "name" | "priceMin" | "currentStock";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
    { value: "name", label: "Naziv" },
    { value: "priceMin", label: "Cena" },
    { value: "currentStock", label: "Stanje" },
];

export default function ProductsPage() {
    const [query, setQuery] = useState<string>("");
    const [sortKey, setSortKey] = useState<SortKey>("name");
    const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
    const [selected, setSelected] = useState<Product | null>(null);
    const [modalOpen, setModalOpen] = useState<boolean>(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const { products, loading } = useProductStore();
    const fetchProducts = useFetchProducts();

    useEffect(() => {
        fetchProducts();
    }, []);

    const openAdd = () => {
        setSelected(null);
        setModalOpen(true);
    };

    const openEdit = (product: Product) => {
        setSelected(product);
        setModalOpen(true);
    };

    const handleSave = async (data: ProductInput) => {
        const name = data.name.toLowerCase();
        const duplicate = products.find((p) => p.name.toLowerCase() === name && p.id !== selected?.id);

        if (duplicate) {
            toast.error(`Proizvod sa nazivom "${data.name}" već postoji.`);
            return;
        }

        try {
            if (selected) {
                await updateProduct(selected.id, data);
                toast.success("Proizvod je uspešno izmenjen.");
            } else {
                await addProduct(data);
                toast.success("Proizvod je uspešno dodat.");
            }
            await fetchProducts();
        } catch {
            toast.error("Došlo je do greške. Pokušajte ponovo.");
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteId) return;

        try {
            await deleteProduct(deleteId);
            setDeleteId(null);
            await fetchProducts();
            toast.success("Proizvod je uspešno obrisan.");
        } catch {
            toast.error("Došlo je do greške. Pokušajte ponovo.");
        }
    };

    const handleSortChipClick = (key: SortKey) => {
        if (key === sortKey) {
            setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        } else {
            setSortKey(key);
            setSortDir("asc");
        }
    };

    const filtered = useMemo(() => {
        const q = query.toLowerCase();
        const list = products.filter((p) => p.name.toLowerCase().includes(q));
        return [...list].sort((a, b) => {
            const va = a[sortKey];
            const vb = b[sortKey];
            const cmp = typeof va === "string"
                ? va.localeCompare(vb as string)
                : (va as number) - (vb as number);
            return sortDir === "asc" ? cmp : -cmp;
        });
    }, [products, query, sortKey, sortDir]);

    const totalQuantity = products.reduce((sum, p) => sum + p.currentStock, 0);
    const totalValueMin = products.reduce((sum, p) => sum + p.priceMin * p.currentStock, 0);
    const totalValueMax = products.reduce((sum, p) => sum + p.priceMax * p.currentStock, 0);
    const deleteTarget = products.find((p) => p.id === deleteId) ?? null;

    return (
        <Box className="products-page">
            <Box className="products-head">
                <Box>
                    <Typography className="products-title" component="h1">
                        Proizvodi
                    </Typography>
                    <Typography className="products-subtitle">
                        Pregled artikala i stanja zaliha
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={openAdd}
                >
                    Dodaj proizvod
                </Button>
            </Box>

            <Box className="stat-row">
                <Box className="stat-card">
                    <Box className="stat-ico"><Inventory2Icon /></Box>
                    <Box className="stat-text">
                        <span className="stat-val">{products.length}</span>
                        <span className="stat-label">Artikala</span>
                    </Box>
                </Box>

                <Box className="stat-card">
                    <Box className="stat-ico"><EuroSymbolIcon /></Box>
                    <Box className="stat-text">
                        <span className="stat-val">
                            {formatPrice(totalValueMin, false)}
                            <span className="stat-val-sep">–</span>
                            {formatPrice(totalValueMax, false)}
                            <span className="amount-cur">EUR</span>
                        </span>
                        <span className="stat-label">Vrednost zaliha</span>
                    </Box>
                </Box>

                <Box className="stat-card">
                    <Box className="stat-ico"><LayersIcon /></Box>
                    <Box className="stat-text">
                        <span className="stat-val">{totalQuantity}</span>
                        <span className="stat-label">Ukupna količina</span>
                    </Box>
                </Box>
            </Box>

            <Box className="products-toolbar">
                <TextField
                    value={query}
                    size="small"
                    placeholder="Pretraži proizvode…"
                    className="products-search"
                    onChange={(e) => setQuery(e.target.value)}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon />
                                </InputAdornment>
                            ),
                            endAdornment: query.trim() && (
                                <InputAdornment position="end">
                                    <CloseIcon
                                        className="products-search-clear"
                                        onClick={() => setQuery("")}
                                    />
                                </InputAdornment>
                            )
                        }
                    }}
                />

                <Box className="sort-chips">
                    {SORT_OPTIONS.map((opt) => {
                        const isActive = sortKey === opt.value;
                        return (
                            <Chip
                                key={opt.value}
                                variant="outlined"
                                className={`sort-chip${isActive ? " active" : ""}`}
                                label={
                                    <Box className="sort-chip-label">
                                        {opt.label}
                                        <Box className={`sort-chip-arrow${isActive ? "" : " sort-chip-arrow-hidden"}`}>
                                            {sortDir === "asc" ? <ArrowUpwardIcon /> : <ArrowDownwardIcon />}
                                        </Box>
                                    </Box>
                                }
                                onClick={() => handleSortChipClick(opt.value)}
                            />
                        );
                    })}
                </Box>
            </Box>

            <Box className="products-content">
                {loading ? (
                    <Loader />
                ) : filtered.length === 0 ? (
                    <EmptyState
                        icon={<SearchOffIcon />}
                        title="Nema rezultata"
                        subtitle={`Nijedan proizvod ne odgovara pretrazi „${query}".`}
                    />
                ) : (
                    <ProductsList
                        products={filtered}
                        onEdit={openEdit}
                        onDelete={setDeleteId}
                    />
                )}
            </Box>

            <ProductModal
                open={modalOpen}
                product={selected}
                onSave={handleSave}
                onClose={() => setModalOpen(false)}
            />

            <ConfirmDialog
                open={deleteId !== null}
                title="Brisanje proizvoda"
                message={<>Da li ste sigurni da želite da obrišete proizvod "<b>{deleteTarget?.name}</b>"?</>}
                onConfirm={handleConfirmDelete}
                onClose={() => setDeleteId(null)}
            />
        </Box>
    );
}