import { useEffect, useRef, useState } from "react";
import dayjs, { type Dayjs } from "dayjs";

//Models
import type { Product } from "../../models/Product";
import type { StockEntry, StockEntryInput, StockEntryItem } from "../../models/StockEntry";

//Material-UI
import { Box, Button, IconButton, InputAdornment, MenuItem, TextField, Typography } from "@mui/material";
import { Add as AddIcon, Close as CloseIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

import "./modal.css";
import "./StockEntryModal.css";

interface ItemForm {
    key: number;
    productId: string;
    productName: string;
    quantity: string;
}

interface StockEntryModalProps {
    open: boolean;
    entry: StockEntry | null;
    products: Product[];
    onSave: (data: StockEntryInput) => Promise<void>;
    onClose: () => void;
}

export default function StockEntryModal({ open, entry, products, onSave, onClose }: StockEntryModalProps) {
    const keyRef = useRef(0);
    const emptyItem = (): ItemForm => ({ key: ++keyRef.current, productId: "", productName: "", quantity: "" });

    const [date, setDate] = useState<Dayjs | null>(() => dayjs());
    const [items, setItems] = useState<ItemForm[]>(() => [emptyItem()]);
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        if (!open) return;

        if (entry) {
            setDate(dayjs(entry.date));
            setItems(entry.items.map((i) => ({
                key: ++keyRef.current,
                productId: i.productId,
                productName: i.productName,
                quantity: String(i.quantity),
            })));
        } else {
            setDate(dayjs());
            setItems([emptyItem()]);
        }
        setLoading(false);
    }, [open, entry]);

    const handleProductChange = (key: number, productId: string) => {
        const product = products.find((p) => p.id === productId);
        setItems((prev) =>
            prev.map((item) =>
                item.key === key ? { ...item, productId, productName: product?.name ?? "" } : item
            )
        );
    };

    const handleQuantityChange = (key: number, value: string) => {
        setItems((prev) => prev.map((item) => item.key === key ? { ...item, quantity: value } : item));
    };

    const addItem = () => {
        setItems((prev) => [...prev, emptyItem()]);
    };

    const removeItem = (key: number) => {
        setItems((prev) => prev.length === 1 ? prev : prev.filter((i) => i.key !== key));
    };

    const validItems: StockEntryItem[] = items
        .filter((i) => i.productId && Number(i.quantity) > 0)
        .map((i) => ({ productId: i.productId, productName: i.productName, quantity: Number(i.quantity) }));

    const chosen = new Set(items.map((i) => i.productId).filter(Boolean));
    const isValid = date !== null && date.isValid() && validItems.length > 0;
    const lastItem = items[items.length - 1];
    const canAddItem = chosen.size < products.length && lastItem.productId !== "" && Number(lastItem.quantity) > 0;

    const handleSave = async () => {
        if (!isValid) return;
        setLoading(true);
        try {
            await onSave({
                date: date!.toDate(),
                items: validItems
            });
            onClose();
        } finally {
            setLoading(false);
        }
    };

    if (!open) return null;

    return (
        <Box className="modal-overlay" onMouseDown={onClose}>
            <Box
                className="modal"
                role="dialog"
                aria-modal="true"
                onMouseDown={(e: React.MouseEvent) => e.stopPropagation()}
            >
                <Box className="modal-head">
                    <Typography className="modal-title" component="h2">
                        {entry ? "Izmeni ulaz" : "Novi ulaz"}
                    </Typography>
                    <IconButton
                        size="small"
                        className="modal-close"
                        onClick={onClose}
                    >
                        <CloseIcon />
                    </IconButton>
                </Box>

                <Box className="modal-body">
                    <DatePicker
                        label="Datum"
                        value={date}
                        format="DD/MM/YYYY"
                        onChange={(newValue) => setDate(newValue)}
                        slotProps={{
                            textField: { size: "small", fullWidth: true }
                        }}
                    />

                    <Box className="entry-block">
                        <Box className="entry-block-head">
                            <span className="entry-block-label">Stavke</span>
                            <span className="entry-count">{items.length}</span>
                        </Box>

                        <Box className="entry-col-headers">
                            <span>Proizvod</span>
                            <span>Količina</span>
                            <span />
                        </Box>

                        <Box className="entry-lines">
                            {items.map((item) => {
                                const opts = products
                                    .filter((p) => !chosen.has(p.id) || p.id === item.productId)
                                    .sort((a, b) => a.name.localeCompare(b.name));
                                return (
                                    <Box key={item.key} className="entry-line">
                                        <TextField
                                            select
                                            value={item.productId}
                                            size="small"
                                            fullWidth
                                            onChange={(e) => handleProductChange(item.key, e.target.value)}
                                            slotProps={{ select: { displayEmpty: true } }}
                                        >
                                            <MenuItem value="" sx={{ color: "#9098ad" }}>Izaberi proizvod…</MenuItem>
                                            {opts.map((p) => (
                                                <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                                            ))}
                                        </TextField>
                                        <TextField
                                            type="number"
                                            value={item.quantity}
                                            size="small"
                                            fullWidth
                                            placeholder="0"
                                            onChange={(e) => handleQuantityChange(item.key, e.target.value)}
                                            slotProps={{
                                                htmlInput: { min: 0, step: 1 },
                                                input: {
                                                    endAdornment: <InputAdornment position="end">kom</InputAdornment>
                                                },
                                            }}
                                        />
                                        <IconButton
                                            size="small"
                                            className="entry-line-del"
                                            disabled={items.length === 1}
                                            onClick={() => removeItem(item.key)}
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    </Box>
                                );
                            })}
                        </Box>

                        <Button
                            variant="dashed"
                            startIcon={<AddIcon />}
                            disabled={!canAddItem}
                            onClick={addItem}
                        >
                            Dodaj artikal
                        </Button>
                    </Box>
                </Box>

                <Box className="modal-footer">
                    <Button
                        variant="secondary"
                        onClick={onClose}
                    >
                        Otkaži
                    </Button>
                    <Button
                        variant="contained"
                        disabled={!isValid || loading}
                        onClick={handleSave}
                    >
                        {loading ? "Čuvanje..." : "Sačuvaj"}
                    </Button>
                </Box>
            </Box>
        </Box>
    );
}