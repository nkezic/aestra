//Helpers
import { formatPrice } from "../../../helpers/formatters";

//Models
import type { Product } from "../../../models/Product";

//Material-UI
import { Box, IconButton } from "@mui/material";
import {
    Delete as DeleteIcon,
    Edit as EditIcon,
    Inventory2 as Inventory2Icon,
} from "@mui/icons-material";

import "./ProductsList.css";

interface ProductsListProps {
    products: Product[];
    onEdit: (product: Product) => void;
    onDelete: (id: string) => void;
}

export default function ProductsList({ products, onEdit, onDelete }: ProductsListProps) {
    return (
        <Box className="prod-list">
            {products.map((product) => {
                const outOfStock = product.currentStock === 0;
                return (
                    <Box key={product.id} className="prod-card">
                        <Box className="pi-icon-wrap">
                            <Inventory2Icon />
                        </Box>
                        <Box className="pi-info">
                            <span className="pi-name">{product.name}</span>
                            <span className="pi-price">
                                {formatPrice(product.price, false)}
                                <span className="pi-cur"> EUR</span>
                            </span>
                        </Box>

                        <Box className="pi-right">
                            <span className={`stock-badge ${outOfStock ? "is-out" : "is-ok"}`}>
                                {outOfStock ? "Nema" : product.currentStock}
                            </span>
                            <Box className="pi-actions">
                                <IconButton
                                    size="small"
                                    className="pi-icon-btn pi-action-edit"
                                    onClick={() => onEdit(product)}
                                >
                                    <EditIcon />
                                </IconButton>
                                <IconButton
                                    size="small"
                                    className="pi-icon-btn pi-action-del"
                                    onClick={() => onDelete(product.id)}
                                >
                                    <DeleteIcon />
                                </IconButton>
                            </Box>
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
}