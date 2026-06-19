import React, { useEffect, useState } from "react";

//Services
import { updateDisplayName } from "../../services/authService";

//Store
import useAuthStore from "../../store/useAuthStore";

//Material-UI
import { Box, Button, IconButton, TextField, Typography } from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";

import "./modal.css";

interface DisplayNameModalProps {
    open: boolean;
    onClose: () => void;
}

export default function DisplayNameModal({ open, onClose }: DisplayNameModalProps) {
    const [displayName, setDisplayName] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);

    const { user, setUser } = useAuthStore();

    useEffect(() => {
        if (open) {
            setDisplayName(user?.displayName ?? "");
        }
    }, [open, user])

    const handleSave = async () => {
        const trimmed = displayName.trim();
        if (!trimmed) return;

        setLoading(true);

        try {
            await updateDisplayName(trimmed);
            setUser({ ...user!, displayName: trimmed });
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
                        Ime i prezime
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
                        value={displayName}
                        size="small"
                        fullWidth
                        placeholder="Unesite ime i prezime"
                        onChange={(e) => setDisplayName(e.target.value)}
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
                        disabled={loading || !displayName.trim()}
                        onClick={handleSave}
                    >
                        {loading ? "Čuvanje..." : "Sačuvaj"}
                    </Button>
                </Box>
            </Box>
        </Box>
    );
}