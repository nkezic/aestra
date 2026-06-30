import { useEffect, useMemo, useState } from "react";
import dayjs, { type Dayjs } from "dayjs";
import { toast } from "react-toastify";

//Services
import { addStockEntry, deleteStockEntry, updateStockEntry } from "../../../services/stockEntryService";

//Store
import useProductStore from "../../../store/useProductStore";
import useStockEntryStore from "../../../store/useStockEntryStore";

//Hooks
import { useFetchProducts } from "../../../hooks/useFetchProducts";
import { useFetchStockEntries } from "../../../hooks/useFetchStockEntries";

//Helpers
import { getPeriodDates, Period } from "../../../helpers/dates";

//Models
import { StockEntry, StockEntryInput } from "../../../models/StockEntry";

//Components
import ConfirmDialog from "../../../components/modals/ConfirmDialog";
import StockEntryModal from "../../../components/modals/StockEntryModal";
import StockEntriesList from "../../../components/custom/StockEntriesList/StockEntriesList";
import EmptyState from "../../../components/custom/EmptyState/EmptyState";
import Loader from "../../../components/custom/Loader/Loader";

//Material-UI
import { Box, Button, InputAdornment, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {
    Add as AddIcon,
    Search as SearchIcon,
    SearchOff as SearchOffIcon,
    Close as CloseIcon
} from "@mui/icons-material";

import "./StockEntriesPage.css";

const PERIOD_OPTIONS: { value: Period; label: string }[] = [
    { value: "today", label: "Danas" },
    { value: "7d", label: "7 dana" },
    { value: "30d", label: "30 dana" },
    { value: "custom", label: "Period" },
];

export default function StockEntriesPage() {
    const [modalOpen, setModalOpen] = useState<boolean>(false);
    const [selected, setSelected] = useState<StockEntry | null>(null);
    const [entryToDelete, setEntryToDelete] = useState<StockEntry | null>(null);
    const [query, setQuery] = useState<string>("");
    const [period, setPeriod] = useState<Period>("today");
    const [from, setFrom] = useState<Dayjs | null>(null);
    const [to, setTo] = useState<Dayjs | null>(null);

    const { products } = useProductStore();
    const { stockEntries, loading, setStockEntries } = useStockEntryStore();
    const fetchProducts = useFetchProducts();
    const fetchStockEntries = useFetchStockEntries();

    useEffect(() => {
        fetchProducts();
    }, []);

    useEffect(() => {
        if (period === "custom" && !(from && to)) {
            setStockEntries([]);
            return;
        }

        const dates = getPeriodDates(period, from, to);
        fetchStockEntries(dates.from, dates.to);
    }, [period, from, to]);

    const openAdd = () => {
        setSelected(null);
        setModalOpen(true);
    };

    const openEdit = (entry: StockEntry) => {
        setSelected(entry);
        setModalOpen(true);
    };

    const handleSave = async (data: StockEntryInput) => {
        try {
            if (selected) {
                await updateStockEntry(selected.id, selected.items, data);
                toast.success("Ulaz je uspešno izmenjen.");
            } else {
                await addStockEntry(data);
                toast.success("Ulaz je uspešno dodat.");
            }
            const dates = getPeriodDates(period, from, to);
            await Promise.all([fetchStockEntries(dates.from, dates.to), fetchProducts()]);
        } catch {
            toast.error("Došlo je do greške. Pokušajte ponovo.");
        }
    };

    const handleConfirmDelete = async () => {
        if (!entryToDelete) return;

        try {
            await deleteStockEntry(entryToDelete.id, entryToDelete.items);
            setEntryToDelete(null);
            const dates = getPeriodDates(period, from, to);
            await Promise.all([fetchStockEntries(dates.from, dates.to), fetchProducts()]);
            toast.success("Ulaz je uspešno obrisan.");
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
        if (!q) return stockEntries;

        return stockEntries.filter((e) => e.items.some((i) => i.productName.toLowerCase().includes(q)));
    }, [stockEntries, query]);

    return (
        <Box className="se-page">
            <Box className="se-head">
                <Box>
                    <Typography className="se-title" component="h1">
                        Ulaz
                    </Typography>
                    <Typography className="se-subtitle">
                        Pregled ulaznih prijema i primljene robe
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={openAdd}
                >
                    Dodaj ulaz
                </Button>
            </Box>

            <Box className="se-toolbar">
                <Box className="se-main-row">
                    <TextField
                        value={query}
                        size="small"
                        placeholder="Pretraži po proizvodu…"
                        className="se-search"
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
                        className="se-period"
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
                    <Box className="se-controls">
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

            <Box className="se-content">
                {loading ? (
                    <Loader />
                ) : filtered.length === 0 ? (
                    <EmptyState
                        icon={<SearchOffIcon />}
                        title="Nema rezultata"
                        subtitle={
                            query.trim()
                                ? "Nema prijema koji odgovaraju pretrazi."
                                : "Nema evidentiranih ulaza za odabrani period."
                        }
                    />
                ) : (
                    <StockEntriesList
                        entries={filtered}
                        onEdit={openEdit}
                        onDelete={setEntryToDelete}
                    />
                )}
            </Box>

            <StockEntryModal
                open={modalOpen}
                entry={selected}
                products={products}
                onSave={handleSave}
                onClose={() => setModalOpen(false)}
            />

            <ConfirmDialog
                open={entryToDelete !== null}
                title="Brisanje ulaza"
                message={<>Da li ste sigurni da želite da obrišete ulaz od <b>{dayjs(entryToDelete?.date).format("DD/MM/YYYY")}</b>?</>}
                onConfirm={handleConfirmDelete}
                onClose={() => setEntryToDelete(null)}
            />
        </Box>
    );
}