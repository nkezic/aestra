import { useEffect, useState } from "react";

//Models
import type { Customer, CustomerInput } from "../../models/Customer";

//Material-UI
import { Box, Button, IconButton, TextField, Typography } from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";

import "./modal.css";

interface CustomerModalProps {
    open: boolean;
    customer: Customer | null;
    onSave: (data: CustomerInput) => Promise<void>;
    onClose: () => void;
}

export default function CustomerModal({ open, customer, onSave, onClose }: CustomerModalProps) {
    const [name, setName] = useState<string>("");
    const [phone, setPhone] = useState<string>("");
    const [email, setEmail] = useState<string>("");
    const [city, setCity] = useState<string>("");
    const [note, setNote] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        if (open) {
            setName(customer?.name ?? "");
            setPhone(customer?.phone ?? "");
            setEmail(customer?.email ?? "");
            setCity(customer?.city ?? "");
            setNote(customer?.note ?? "");
        }
    }, [open, customer]);

    const handleSave = async () => {
        setLoading(true);
        try {
            await onSave({
                name: name.trim(),
                phone: phone.trim(),
                email: email.trim(),
                city: city.trim(),
                note: note.trim()
            });
            onClose();
        } finally {
            setLoading(false);
        }
    };

    const isValid = name.trim() !== "";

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
                        {customer ? "Izmeni kupca" : "Dodaj kupca"}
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
                        label="Naziv"
                        value={name}
                        size="small"
                        fullWidth
                        onChange={(e) => setName(e.target.value)}
                    />
                    <TextField
                        label="Telefon"
                        value={phone}
                        size="small"
                        fullWidth
                        onChange={(e) => setPhone(e.target.value)}
                    />
                    <TextField
                        label="Email"
                        value={email}
                        size="small"
                        fullWidth
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <TextField
                        label="Grad"
                        value={city}
                        size="small"
                        fullWidth
                        onChange={(e) => setCity(e.target.value)}
                    />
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