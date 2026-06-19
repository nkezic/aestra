import dayjs from "dayjs";

//Models
import type { StockEntry } from "../../../models/StockEntry";

//Material-UI
import { Box, IconButton } from "@mui/material";
import { CalendarMonth as CalendarMonthIcon, Delete as DeleteIcon, Edit as EditIcon } from "@mui/icons-material";

import "./StockEntriesList.css";

interface StockEntriesListProps {
    entries: StockEntry[];
    onEdit: (entry: StockEntry) => void;
    onDelete: (entry: StockEntry) => void;
}

export default function StockEntriesList({ entries, onEdit, onDelete }: StockEntriesListProps) {
    return (
        <Box className="uc-list">
            {entries.map((entry) => (
                <Box key={entry.id} className="uc-card">
                    <Box className="uc-head">
                        <Box className="uc-date">
                            <CalendarMonthIcon />
                            {dayjs(entry.date).format("DD/MM/YYYY")}
                        </Box>

                        <Box className="uc-actions">
                            <IconButton
                                size="small"
                                className="uc-icon-btn uc-action-edit"
                                onClick={() => onEdit(entry)}
                            >
                                <EditIcon />
                            </IconButton>
                            <IconButton
                                size="small"
                                className="uc-icon-btn uc-action-del"
                                onClick={() => onDelete(entry)}
                            >
                                <DeleteIcon />
                            </IconButton>
                        </Box>
                    </Box>

                    <Box>
                        {entry.items.map((item) => (
                            <Box key={item.productId} className="uc-item">
                                <span className="uc-name">{item.productName}</span>
                                <span className="uc-qty">{item.quantity} kom</span>
                            </Box>
                        ))}
                    </Box>
                </Box>
            ))}
        </Box>
    );
}