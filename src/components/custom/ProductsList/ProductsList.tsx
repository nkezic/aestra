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
    EuroSymbol as EuroSymbolIcon,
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
                const samePrice = product.priceMin === product.priceMax;
                return (
                    <Box key={product.id} className="prod-card">
                        <Box className="pi-icon-wrap">
                            <Inventory2Icon />
                        </Box>

                        <Box className="pi-body">
                            <Box className="pi-top">
                                <span className="pi-name">{product.name}</span>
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

                            <Box className="pi-bottom">
                                <span className="pi-meta-item">
                                    <EuroSymbolIcon className="pi-meta-icon" />
                                    {samePrice
                                        ? <>{formatPrice(product.priceMin, false)}<span className="pi-cur"> EUR</span></>
                                        : <>{formatPrice(product.priceMin, false)} – {formatPrice(product.priceMax, false)}<span className="pi-cur"> EUR</span></>
                                    }
                                </span>
                                <span className={`stock-badge ${outOfStock ? "is-out" : "is-ok"}`}>
                                    {outOfStock ? "Nema" : product.currentStock}
                                </span>
                            </Box>
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
}