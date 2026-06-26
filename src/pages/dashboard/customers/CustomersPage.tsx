import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

//Services
import { addCustomer, deleteCustomer, updateCustomer } from "../../../services/customerService";

//Store
import useCustomerStore from "../../../store/useCustomerStore";

//Hooks
import { useFetchCustomers } from "../../../hooks/useFetchCustomers";

//Models
import type { Customer, CustomerInput } from "../../../models/Customer";

//Components
import ConfirmDialog from "../../../components/modals/ConfirmDialog";
import CustomerModal from "../../../components/modals/CustomerModal";
import CustomersList from "../../../components/custom/CustomersList/CustomersList";
import Loader from "../../../components/custom/Loader/Loader";
import EmptyState from "../../../components/custom/EmptyState/EmptyState";

//Material-UI
import { Box, Button, Chip, InputAdornment, TextField, Typography } from "@mui/material";
import {
    Add as AddIcon,
    Search as SearchIcon,
    SearchOff as SearchOffIcon,
    Close as CloseIcon,
    PeopleAlt as PeopleAltIcon,
    LocationOn as LocationOnIcon,
    ArrowUpward as ArrowUpwardIcon,
    ArrowDownward as ArrowDownwardIcon,
} from "@mui/icons-material";

import "./CustomersPage.css";

type SortKey = "name" | "city";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
    { value: "name", label: "Naziv" },
    { value: "city", label: "Grad" },
];

export default function CustomersPage() {
    const [query, setQuery] = useState<string>("");
    const [sortKey, setSortKey] = useState<SortKey>("name");
    const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
    const [selected, setSelected] = useState<Customer | null>(null);
    const [modalOpen, setModalOpen] = useState<boolean>(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const { customers, loading } = useCustomerStore();
    const fetchCustomers = useFetchCustomers();

    useEffect(() => {
        fetchCustomers();
    }, []);

    const openAdd = () => {
        setSelected(null);
        setModalOpen(true);
    };

    const openEdit = (customer: Customer) => {
        setSelected(customer);
        setModalOpen(true);
    };

    const handleSave = async (data: CustomerInput) => {
        const name = data.name.toLowerCase();
        const duplicate = customers.find((c) => c.name.toLowerCase() === name && c.id !== selected?.id);

        if (duplicate) {
            toast.error(`Kupac sa nazivom "${data.name}" već postoji.`);
            return;
        }

        try {
            if (selected) {
                await updateCustomer(selected.id, data);
                toast.success("Kupac je uspešno izmenjen.");
            } else {
                await addCustomer(data);
                toast.success("Kupac je uspešno dodat.");
            }
            await fetchCustomers();
        } catch {
            toast.error("Došlo je do greške. Pokušajte ponovo.");
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteId) return;

        try {
            await deleteCustomer(deleteId);
            setDeleteId(null);
            await fetchCustomers();
            toast.success("Kupac je uspešno obrisan.");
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
        const q = query.trim().toLowerCase();
        const list = customers.filter((c) => c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q));
        return [...list].sort((a, b) => {
            const va = a[sortKey];
            const vb = b[sortKey];
            const cmp = va.localeCompare(vb);
            return sortDir === "asc" ? cmp : -cmp;
        });
    }, [customers, query, sortKey, sortDir]);

    const cityCount = new Set(customers.map((c) => c.city).filter(Boolean)).size;
    const deleteTarget = customers.find((c) => c.id === deleteId) ?? null;

    return (
        <Box className="customer-page">
            <Box className="customer-head">
                <Box>
                    <Typography className="customer-title" component="h1">
                        Kupci
                    </Typography>
                    <Typography className="customer-subtitle">
                        Pregled kupaca
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={openAdd}
                >
                    Dodaj kupca
                </Button>
            </Box>

            <Box className="stat-row">
                <Box className="stat-card">
                    <Box className="stat-ico"><PeopleAltIcon /></Box>
                    <Box className="stat-text">
                        <span className="stat-val">{customers.length}</span>
                        <span className="stat-label">Ukupno kupaca</span>
                    </Box>
                </Box>

                <Box className="stat-card">
                    <Box className="stat-ico"><LocationOnIcon /></Box>
                    <Box className="stat-text">
                        <span className="stat-val">{cityCount}</span>
                        <span className="stat-label">Gradova</span>
                    </Box>
                </Box>
            </Box>

            <Box className="customer-toolbar">
                <TextField
                    value={query}
                    size="small"
                    placeholder="Pretraži kupce…"
                    className="customer-search"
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
                                        className="customer-search-clear"
                                        onClick={() => setQuery("")}
                                    />
                                </InputAdornment>
                            ),
                        },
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

            <Box className="customer-content">
                {loading ? (
                    <Loader />
                ) : filtered.length === 0 ? (
                    <EmptyState
                        icon={<SearchOffIcon />}
                        title="Nema rezultata"
                        subtitle={`Nijedan kupac ne odgovara pretrazi „${query}".`}
                    />
                ) : (
                    <CustomersList
                        customers={filtered}
                        onEdit={openEdit}
                        onDelete={setDeleteId}
                    />
                )}
            </Box>

            <CustomerModal
                open={modalOpen}
                customer={selected}
                onSave={handleSave}
                onClose={() => setModalOpen(false)}
            />

            <ConfirmDialog
                open={deleteId !== null}
                title="Brisanje kupca"
                message={<>Da li ste sigurni da želite da obrišete kupca "<b>{deleteTarget?.name}</b>"?</>}
                onConfirm={handleConfirmDelete}
                onClose={() => setDeleteId(null)}
            />
        </Box>
    );
}