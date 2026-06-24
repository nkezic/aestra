//Models
import type { Customer } from "../../../models/Customer";

//Material-UI
import { Box, IconButton } from "@mui/material";
import {
    Delete as DeleteIcon,
    Edit as EditIcon,
    Person as PersonIcon,
    LocationOn as LocationOnIcon,
    Phone as PhoneIcon,
    Email as EmailIcon,
} from "@mui/icons-material";

import "./CustomersList.css";

interface CustomersListProps {
    customers: Customer[];
    onEdit: (customer: Customer) => void;
    onDelete: (id: string) => void;
}

export default function CustomersList({ customers, onEdit, onDelete }: CustomersListProps) {
    return (
        <Box className="cust-list">
            {customers.map((customer) => (
                <Box key={customer.id} className="cust-card">
                    <Box className="ci-icon-wrap">
                        <PersonIcon />
                    </Box>

                    <Box className="ci-info">
                        <span className="ci-name">{customer.name}</span>

                        {(customer.city || customer.phone || customer.email) && (
                            <Box className="ci-meta-row">
                                {customer.city && (
                                    <span className="ci-meta-item">
                                        <LocationOnIcon className="ci-meta-icon" />
                                        {customer.city}
                                    </span>
                                )}
                                {customer.phone && (
                                    <span className="ci-meta-item">
                                        <PhoneIcon className="ci-meta-icon" />
                                        {customer.phone}
                                    </span>
                                )}
                                {customer.email && (
                                    <span className="ci-meta-item">
                                        <EmailIcon className="ci-meta-icon" />
                                        {customer.email}
                                    </span>
                                )}
                            </Box>
                        )}

                        {customer.note && (
                            <span className="ci-note">{customer.note}</span>
                        )}
                    </Box>

                    <Box className="ci-actions">
                        <IconButton
                            size="small"
                            className="ci-icon-btn ci-action-edit"
                            onClick={() => onEdit(customer)}
                        >
                            <EditIcon />
                        </IconButton>
                        <IconButton
                            size="small"
                            className="ci-icon-btn ci-action-del"
                            onClick={() => onDelete(customer.id)}
                        >
                            <DeleteIcon />
                        </IconButton>
                    </Box>
                </Box>
            ))}
        </Box>
    );
}