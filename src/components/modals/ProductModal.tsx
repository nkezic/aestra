import { useEffect, useState } from "react";

//Models
import type { Product, ProductInput } from "../../models/Product";

//Material-UI
import { Box, Button, IconButton, InputAdornment, TextField, Typography } from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";

import "./modal.css";

interface ProductModalProps {
    open: boolean;
    product: Product | null;
    onSave: (data: ProductInput) => Promise<void>;
    onClose: () => void;
}

export default function ProductModal({ open, product, onSave, onClose }: ProductModalProps) {
    const [name, setName] = useState<string>("");
    const [priceMin, setPriceMin] = useState<string>("");
    const [priceMax, setPriceMax] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        if (open) {
            setName(product?.name ?? "");
            setPriceMin(product ? String(product.priceMin) : "");
            setPriceMax(product ? String(product.priceMax) : "");
        }
    }, [open, product]);

    const handleSave = async () => {
        setLoading(true);
        try {
            await onSave({
                name: name.trim(),
                priceMin: Number(priceMin),
                priceMax: Number(priceMax)
            });
            onClose();
        } finally {
            setLoading(false);
        }
    };

    const minVal = Number(priceMin);
    const maxVal = Number(priceMax);
    const isValid =
        name.trim() !== "" &&
        priceMin !== "" &&
        priceMax !== "" &&
        minVal >= 0 &&
        maxVal >= minVal;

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
                        {product ? "Izmeni proizvod" : "Dodaj proizvod"}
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
                    <TextField
                        label="Naziv *"
                        value={name}
                        size="small"
                        fullWidth
                        onChange={(e) => setName(e.target.value)}
                    />
                    <Box className="modal-row">
                        <TextField
                            label="Min cena *"
                            type="number"
                            value={priceMin}
                            size="small"
                            fullWidth
                            onChange={(e) => setPriceMin(e.target.value)}
                            slotProps={{
                                htmlInput: { min: 0, step: 1 },
                                input: {
                                    endAdornment: <InputAdornment position="end">EUR</InputAdornment>
                                }
                            }}
                        />
                        <TextField
                            label="Max cena *"
                            type="number"
                            value={priceMax}
                            size="small"
                            fullWidth
                            onChange={(e) => setPriceMax(e.target.value)}
                            slotProps={{
                                htmlInput: { min: 0, step: 1 },
                                input: {
                                    endAdornment: <InputAdornment position="end">EUR</InputAdornment>
                                }
                            }}
                        />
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