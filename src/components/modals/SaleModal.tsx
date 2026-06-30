import { useEffect, useRef, useState } from "react";
import dayjs, { type Dayjs } from "dayjs";

//Models
import { Product } from "../../models/Product";
import { Customer } from "../../models/Customer";
import { Sale, SaleInput, SaleItem } from "../../models/Sale";

//Helpers
import { formatPrice } from "../../helpers/formatters";

//Material-UI
import { Autocomplete, Box, Button, IconButton, TextField, Typography } from "@mui/material";
import { Add as AddIcon, Close as CloseIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

import "./modal.css";
import "./SaleModal.css";

interface ItemForm {
    key: number;
    productId: string;
    productName: string;
    quantity: string;
    unitPrice: string;
    priceMin: number;
    priceMax: number;
}

interface SaleModalProps {
    open: boolean;
    sale: Sale | null;
    products: Product[];
    customers: Customer[];
    onSave: (data: SaleInput) => Promise<void>;
    onClose: () => void;
}

export default function SaleModal({ open, sale, products, customers, onSave, onClose }: SaleModalProps) {
    const keyRef = useRef(0);
    const emptyItem = (): ItemForm => ({
        key: ++keyRef.current,
        productId: "",
        productName: "",
        quantity: "",
        unitPrice: "",
        priceMin: 0,
        priceMax: 0
    });

    const [date, setDate] = useState<Dayjs | null>(() => dayjs());
    const [customerId, setCustomerId] = useState<string>("");
    const [customerName, setCustomerName] = useState<string>("");
    const [note, setNote] = useState<string>("");
    const [items, setItems] = useState<ItemForm[]>(() => [emptyItem()]);
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        if (!open) return;

        if (sale) {
            setDate(dayjs(sale.date));
            setCustomerId(sale.customerId);
            setCustomerName(sale.customerName);
            setNote(sale.note);
            setItems(sale.items.map((i) => ({
                key: ++keyRef.current,
                productId: i.productId,
                productName: i.productName,
                quantity: String(i.quantity),
                unitPrice: String(i.unitPrice),
                priceMin: i.priceMin,
                priceMax: i.priceMax,
            })));
        } else {
            setDate(dayjs());
            setCustomerId("");
            setCustomerName("");
            setNote("");
            setItems([emptyItem()]);
        }
        setLoading(false);
    }, [open, sale]);

    const handleCustomerChange = (customer: Customer | null) => {
        setCustomerId(customer?.id ?? "");
        setCustomerName(customer?.name ?? "");
    };

    const handleProductChange = (key: number, product: Product | null) => {
        setItems((prev) =>
            prev.map((item) =>
                item.key === key
                    ? {
                        ...item,
                        productId: product?.id ?? "",
                        productName: product?.name ?? "",
                        priceMin: product?.priceMin ?? 0,
                        priceMax: product?.priceMax ?? 0,
                        unitPrice: "",
                    }
                    : item
            )
        );
    };

    const handleQuantityChange = (key: number, value: string) => {
        setItems((prev) => prev.map((item) => item.key === key ? { ...item, quantity: value } : item));
    };

    const handlePriceChange = (key: number, value: string) => {
        setItems((prev) => prev.map((item) => item.key === key ? { ...item, unitPrice: value } : item));
    };

    const addItem = () => {
        setItems((prev) => [...prev, emptyItem()]);
    };

    const removeItem = (key: number) => {
        setItems((prev) => prev.length === 1 ? prev : prev.filter((i) => i.key !== key));
    };

    const validItems: SaleItem[] = items
        .filter((i) => i.productId && Number(i.quantity) > 0 && i.unitPrice !== "")
        .map((i) => ({
            productId: i.productId,
            productName: i.productName,
            quantity: Number(i.quantity),
            unitPrice: Number(i.unitPrice),
            priceMin: i.priceMin,
            priceMax: i.priceMax,
        }));

    const sortedCustomers = customers.slice().sort((a, b) => a.name.localeCompare(b.name));
    const chosen = new Set(items.map((i) => i.productId).filter(Boolean));
    const allItemsValid = items.length > 0 && validItems.length === items.length;
    const isValid = date !== null && date.isValid() && customerId !== "" && allItemsValid;
    const lastItem = items[items.length - 1];
    const canAddItem =
        chosen.size < products.length &&
        lastItem.productId !== "" &&
        Number(lastItem.quantity) > 0 &&
        lastItem.unitPrice !== "";
    const totalRevenue = validItems.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);

    const handleSave = async () => {
        if (!isValid) return;

        setLoading(true);
        try {
            await onSave({
                date: date!.toDate(),
                customerId,
                customerName,
                note: note.trim(),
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
                className="modal sale-modal"
                role="dialog"
                aria-modal="true"
                onMouseDown={(e: React.MouseEvent) => e.stopPropagation()}
            >
                <Box className="modal-head">
                    <Typography className="modal-title" component="h2">
                        {sale ? "Izmeni prodaju" : "Nova prodaja"}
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
                    <Box className="modal-row">
                        <DatePicker
                            label="Datum *"
                            value={date}
                            format="DD/MM/YYYY"
                            onChange={(newValue) => setDate(newValue)}
                            slotProps={{
                                textField: { size: "small", fullWidth: true }
                            }}
                        />
                        <Autocomplete
                            options={sortedCustomers}
                            getOptionLabel={(c) => c.name}
                            value={sortedCustomers.find((c) => c.id === customerId) ?? null}
                            isOptionEqualToValue={(opt, val) => opt.id === val.id}
                            noOptionsText="Nema rezultata"
                            fullWidth
                            onChange={(_, c) => handleCustomerChange(c)}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Kupac *"
                                    size="small"
                                />
                            )}
                        />
                    </Box>

                    <Box className="sale-entry-block">
                        <Box className="entry-block-head">
                            <span className="entry-block-label">Stavke *</span>
                            <span className="entry-count">{items.length}</span>
                        </Box>

                        <Box className="sale-col-headers">
                            <span>Proizvod</span>
                            <span>Količina</span>
                            <span>Cena</span>
                            <span />
                        </Box>

                        <Box className="entry-lines">
                            {items.map((item) => {
                                const opts = products
                                    .filter((p) => !chosen.has(p.id) || p.id === item.productId)
                                    .sort((a, b) => a.name.localeCompare(b.name));
                                const samePrice = item.priceMin === item.priceMax;
                                return (
                                    <Box key={item.key} className="sale-line">
                                        <Autocomplete
                                            options={opts}
                                            getOptionLabel={(p) => p.name}
                                            value={products.find((p) => p.id === item.productId) ?? null}
                                            isOptionEqualToValue={(opt, val) => opt.id === val.id}
                                            noOptionsText="Nema rezultata"
                                            fullWidth
                                            onChange={(_, p) => handleProductChange(item.key, p)}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    size="small"
                                                />
                                            )}
                                        />
                                        <TextField
                                            type="number"
                                            value={item.quantity}
                                            size="small"
                                            placeholder="0"
                                            onChange={(e) => handleQuantityChange(item.key, e.target.value)}
                                            slotProps={{
                                                htmlInput: { min: 0, step: 1 }
                                            }}
                                        />
                                        <TextField
                                            type="number"
                                            value={item.unitPrice}
                                            size="small"
                                            placeholder={item.productId ? (samePrice ? `${item.priceMin}` : `${item.priceMin}–${item.priceMax}`) : "0"}
                                            onChange={(e) => handlePriceChange(item.key, e.target.value)}
                                            slotProps={{ htmlInput: { min: 0, step: 1 } }}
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

                        <Box className="sale-entry-footer">
                            <Button
                                variant="dashed"
                                startIcon={<AddIcon />}
                                disabled={!canAddItem}
                                onClick={addItem}
                            >
                                Dodaj artikal
                            </Button>
                            {validItems.length > 0 && (
                                <span className="sale-total">
                                    Ukupno: <b>{formatPrice(totalRevenue)}</b>
                                </span>
                            )}
                        </Box>
                    </Box>

                    <TextField
                        label="Napomena"
                        value={note}
                        size="small"
                        fullWidth
                        multiline
                        rows={2}
                        onChange={(e) => setNote(e.target.value)}
                    />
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