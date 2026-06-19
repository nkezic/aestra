import { ReactNode } from "react";

//Material-UI
import { Box } from "@mui/material";

import "./EmptyState.css";

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    subtitle?: string;
}

export default function EmptyState({ icon, title, subtitle }: EmptyStateProps) {
    return (
        <Box className="es-wrap">
            {icon && <Box className="es-icon">{icon}</Box>}
            <Box className="es-title">{title}</Box>
            {subtitle && <Box className="es-sub">{subtitle}</Box>}
        </Box>
    );
}