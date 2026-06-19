import React from "react";

//Material-UI
import { Box, Button, IconButton, Typography } from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";

import "./modal.css";

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    message: React.ReactNode;
    confirmLabel?: string;
    onConfirm: () => void;
    onClose: () => void;
}

export default function ConfirmDialog({ open, title, message, confirmLabel = "Obriši", onConfirm, onClose }: ConfirmDialogProps) {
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
                        {title}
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
                    <Typography sx={{ color: "#5a6178", fontSize: "15px" }}>
                        {message}
                    </Typography>
                </Box>

                <Box className="modal-footer">
                    <Button
                        variant="secondary"
                        onClick={onClose}
                    >
                        Otkaži
                    </Button>
                    <Button
                        variant="danger"
                        onClick={onConfirm}
                    >
                        {confirmLabel}
                    </Button>
                </Box>
            </Box>
        </Box>
    );
}