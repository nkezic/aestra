import { useEffect, useMemo, useState } from "react";
import dayjs, { type Dayjs } from "dayjs";
import { toast } from "react-toastify";

//Services
import { addSale, deleteSale, updateSale } from "../../../services/saleService";

//Store
import useProductStore from "../../../store/useProductStore";
import useCustomerStore from "../../../store/useCustomerStore";
import useSaleStore from "../../../store/useSaleStore";

//Hooks
import { useFetchProducts } from "../../../hooks/useFetchProducts";
import { useFetchCustomers } from "../../../hooks/useFetchCustomers";
import { useFetchSales } from "../../../hooks/useFetchSales";

//Helpers
import { getPeriodDates, Period } from "../../../helpers/dates";
import { formatPrice } from "../../../helpers/formatters";

//Models
import { Sale, SaleInput } from "../../../models/Sale";

//Components
import ConfirmDialog from "../../../components/modals/ConfirmDialog";
import SaleModal from "../../../components/modals/SaleModal";
import SalesList from "../../../components/custom/SalesList/SalesList";
import EmptyState from "../../../components/custom/EmptyState/EmptyState";
import Loader from "../../../components/custom/Loader/Loader";

//Material-UI
import { Box, Button, InputAdornment, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {
    Add as AddIcon,
    Search as SearchIcon,
    SearchOff as SearchOffIcon,
    Close as CloseIcon,
    PointOfSale as PointOfSaleIcon,
    TrendingDown as TrendingDownIcon,
    TrendingUp as TrendingUpIcon,
    Receipt as ReceiptIcon
} from "@mui/icons-material";

import "./SalesPage.css";

const PERIOD_OPTIONS: { value: Period; label: string }[] = [
    { value: "today", label: "Danas" },
    { value: "7d", label: "7 dana" },
    { value: "30d", label: "30 dana" },
    { value: "custom", label: "Period" },
];

export default function SalesPage() {
    const [modalOpen, setModalOpen] = useState<boolean>(false);
    const [selected, setSelected] = useState<Sale | null>(null);
    const [saleToDelete, setSaleToDelete] = useState<Sale | null>(null);
    const [query, setQuery] = useState<string>("");
    const [period, setPeriod] = useState<Period>("today");
    const [from, setFrom] = useState<Dayjs | null>(null);
    const [to, setTo] = useState<Dayjs | null>(null);

    const { products } = useProductStore();
    const { customers } = useCustomerStore();
    const { sales, loading, setSales } = useSaleStore();
    const fetchProducts = useFetchProducts();
    const fetchCustomers = useFetchCustomers();
    const fetchSales = useFetchSales();

    useEffect(() => {
        fetchProducts();
        fetchCustomers();
    }, []);

    useEffect(() => {
        if (period === "custom" && !(from && to)) {
            setSales([]);
            return;
        }
        const dates = getPeriodDates(period, from, to);
        fetchSales(dates.from, dates.to);
    }, [period, from, to]);

    const openAdd = () => {
        setSelected(null);
        setModalOpen(true);
    };

    const openEdit = (sale: Sale) => {
        setSelected(sale);
        setModalOpen(true);
    };

    const handleSave = async (data: SaleInput) => {
        try {
            if (selected) {
                await updateSale(selected.id, selected.items, data);
                toast.success("Prodaja je uspešno izmenjena.");
            } else {
                await addSale(data);
                toast.success("Prodaja je uspešno dodata.");
            }
            const dates = getPeriodDates(period, from, to);
            await Promise.all([fetchSales(dates.from, dates.to), fetchProducts()]);
        } catch {
            toast.error("Došlo je do greške. Pokušajte ponovo.");
        }
    };

    const handleConfirmDelete = async () => {
        if (!saleToDelete) return;

        try {
            await deleteSale(saleToDelete.id, saleToDelete.items);
            setSaleToDelete(null);
            const dates = getPeriodDates(period, from, to);
            await Promise.all([fetchSales(dates.from, dates.to), fetchProducts()]);
            toast.success("Prodaja je uspešno obrisana.");
        } catch {
            toast.error("Došlo je do greške. Pokušajte ponovo.");
        }
    };

    const handlePeriodChange = (_: React.MouseEvent<HTMLElement>, val: string | null) => {
        if (!val) return;

        setPeriod(val as Period);
        if (val !== "custom") {
            setFrom(null);
            setTo(null);
        }
    };

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return sales;

        return sales.filter((s) =>
            s.items.some((i) => i.productName.toLowerCase().includes(q)) ||
            s.customerName.toLowerCase().includes(q)
        );
    }, [sales, query]);

    const totalRevenue = sales.reduce((sum, s) => sum + s.items.reduce((si, i) => si + i.quantity * i.unitPrice, 0), 0);
    const totalProfit = sales.reduce((sum, s) => sum + s.items.reduce((si, i) => si + i.quantity * (i.unitPrice - i.priceMin), 0), 0);

    return (
        <Box className="sales-page">
            <Box className="sales-head">
                <Box>
                    <Typography className="sales-title" component="h1">
                        Prodaja
                    </Typography>
                    <Typography className="sales-subtitle">
                        Pregled prodaje i ostvarenih prihoda
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={openAdd}
                >
                    Dodaj prodaju
                </Button>
            </Box>

            <Box className="stat-row">
                <Box className="stat-card">
                    <Box className="stat-ico"><ReceiptIcon /></Box>
                    <Box className="stat-text">
                        <span className="stat-val">{sales.length}</span>
                        <span className="stat-label">Prodaja</span>
                    </Box>
                </Box>

                <Box className="stat-card">
                    <Box className="stat-ico"><PointOfSaleIcon /></Box>
                    <Box className="stat-text">
                        <span className="stat-val">
                            {formatPrice(totalRevenue, false)}
                            <span className="amount-cur">EUR</span>
                        </span>
                        <span className="stat-label">Promet</span>
                    </Box>
                </Box>

                <Box className={`stat-card ${totalProfit > 0 ? "stat-card-pos" : totalProfit < 0 ? "stat-card-neg" : ""}`}>
                    <Box className="stat-ico">
                        {totalProfit < 0 ? <TrendingDownIcon /> : <TrendingUpIcon />}
                    </Box>
                    <Box className="stat-text">
                        <span className="stat-val">
                            {formatPrice(totalProfit, false)}
                            <span className="amount-cur">EUR</span>
                        </span>
                        <span className="stat-label">Zarada</span>
                    </Box>
                </Box>
            </Box>

            <Box className="sales-toolbar">
                <Box className="sales-main-row">
                    <TextField
                        value={query}
                        size="small"
                        placeholder="Pretraži po proizvodu ili kupcu…"
                        className="sales-search"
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
                                            className="se-search-clear"
                                            onClick={() => setQuery("")}
                                        />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />
                    <ToggleButtonGroup
                        value={period}
                        exclusive
                        className="sales-period"
                        onChange={handlePeriodChange}
                    >
                        {PERIOD_OPTIONS.map((opt) => (
                            <ToggleButton key={opt.value} value={opt.value}>
                                {opt.label}
                            </ToggleButton>
                        ))}
                    </ToggleButtonGroup>
                </Box>

                {period === "custom" && (
                    <Box className="sales-controls">
                        <Box className="se-daterange">
                            <DatePicker
                                label="Od"
                                value={from}
                                format="DD/MM/YYYY"
                                maxDate={to ?? undefined}
                                onChange={setFrom}
                                slotProps={{ textField: { size: "small", className: "se-date-field" } }}
                            />
                            <span className="se-daterange-sep">–</span>
                            <DatePicker
                                label="Do"
                                value={to}
                                format="DD/MM/YYYY"
                                minDate={from ?? undefined}
                                onChange={setTo}
                                slotProps={{ textField: { size: "small", className: "se-date-field" } }}
                            />
                        </Box>
                    </Box>
                )}
            </Box>

            <Box className="sales-content">
                {loading ? (
                    <Loader />
                ) : filtered.length === 0 ? (
                    <EmptyState
                        icon={<SearchOffIcon />}
                        title="Nema rezultata"
                        subtitle={
                            query.trim()
                                ? "Nema prodaje koja odgovara pretrazi."
                                : "Nema evidentiranih prodaja za odabrani period."
                        }
                    />
                ) : (
                    <SalesList
                        sales={filtered}
                        onEdit={openEdit}
                        onDelete={setSaleToDelete}
                    />
                )}
            </Box>

            <SaleModal
                open={modalOpen}
                sale={selected}
                products={products}
                customers={customers}
                onSave={handleSave}
                onClose={() => setModalOpen(false)}
            />

            <ConfirmDialog
                open={saleToDelete !== null}
                title="Brisanje prodaje"
                message={<>Da li ste sigurni da želite da obrišete prodaju od <b>{dayjs(saleToDelete?.date).format("DD/MM/YYYY")}</b>?</>}
                onConfirm={handleConfirmDelete}
                onClose={() => setSaleToDelete(null)}
            />
        </Box>
    );
}