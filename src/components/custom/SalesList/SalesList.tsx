import dayjs from "dayjs";

//Helpers
import { formatPrice } from "../../../helpers/formatters";

//Models
import { Sale } from "../../../models/Sale";

//Material-UI
import { Box, IconButton } from "@mui/material";
import {
    CalendarMonth as CalendarMonthIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    Notes as NotesIcon,
    Person as PersonIcon,
    TrendingDown as TrendingDownIcon,
    TrendingUp as TrendingUpIcon,
} from "@mui/icons-material";

import "./SalesList.css";

interface SalesListProps {
    sales: Sale[];
    onEdit: (sale: Sale) => void;
    onDelete: (sale: Sale) => void;
}

export default function SalesList({ sales, onEdit, onDelete }: SalesListProps) {
    return (
        <Box className="sl-list">
            {sales.map((sale) => {
                const revenue = sale.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
                const profit = sale.items.reduce((sum, i) => sum + i.quantity * (i.unitPrice - i.priceMin), 0);
                const isPos = profit > 0;
                const isNeg = profit < 0;
                return (
                    <Box key={sale.id} className="sl-card">
                        <Box className="sl-head">
                            <Box className="sl-head-left">
                                <Box className="sl-date">
                                    <CalendarMonthIcon />
                                    {dayjs(sale.date).format("DD/MM/YYYY")}
                                </Box>
                                <Box className="sl-customer">
                                    <PersonIcon />
                                    {sale.customerName}
                                </Box>
                            </Box>

                            <Box className="sl-actions">
                                <IconButton
                                    size="small"
                                    className="sl-icon-btn sl-action-edit"
                                    onClick={() => onEdit(sale)}
                                >
                                    <EditIcon />
                                </IconButton>
                                <IconButton
                                    size="small"
                                    className="sl-icon-btn sl-action-del"
                                    onClick={() => onDelete(sale)}
                                >
                                    <DeleteIcon />
                                </IconButton>
                            </Box>
                        </Box>

                        <Box className="sl-items">
                            {sale.items.map((item) => (
                                <Box key={item.productId} className="sl-item">
                                    <span className="sl-item-name">
                                        {item.productName} × {item.quantity}
                                    </span>
                                    <span className="sl-item-total">
                                        {formatPrice(item.quantity * item.unitPrice, false)}
                                        <span className="sl-cur">EUR</span>
                                    </span>
                                </Box>
                            ))}
                        </Box>

                        <Box className="sl-summary">
                            <Box className="sl-summary-row">
                                <span className="sl-summary-label">Ukupno</span>
                                <span className="sl-revenue">
                                    {formatPrice(revenue, false)}
                                    <span className="sl-cur">EUR</span>
                                </span>
                            </Box>
                            <Box className="sl-summary-row">
                                <span className="sl-summary-label">Zarada</span>
                                <span className={`sl-profit ${isPos ? "is-pos" : isNeg ? "is-neg" : "is-neu"}`}>
                                    {isPos && <TrendingUpIcon />}
                                    {isNeg && <TrendingDownIcon />}
                                    {isPos && <span>+</span>}
                                    {isNeg && <span>-</span>}
                                    <span>{formatPrice(Math.abs(profit), false)} EUR</span>
                                </span>
                            </Box>
                        </Box>

                        {sale.note && (
                            <Box className="sl-note">
                                <NotesIcon />
                                <span>{sale.note}</span>
                            </Box>
                        )}
                    </Box>
                );
            })}
        </Box>
    );
}