import { useState } from "react";
import { useNavigate, NavLink, Outlet, useLocation } from "react-router-dom";

//Services
import { logout } from "../../services/authService";

//Store
import useAuthStore from "../../store/useAuthStore";

//Components
import DisplayNameModal from "../../components/modals/DisplayNameModal";

//Material-UI
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import {
    Menu as MenuIcon,
    Close as CloseIcon,
    Input as InputIcon,
    Inventory as InventoryIcon,
    PeopleAlt as PeopleAltIcon,
    ShoppingCart as ShoppingCartIcon,
    ExitToApp as ExitToAppIcon,
    Person as PersonIcon,
    Edit as EditIcon
} from "@mui/icons-material";

import "./Dashboard.css";

const navItems = [
    { label: "Proizvodi", path: "/dashboard/products", icon: <InventoryIcon /> },
    { label: "Kupci", path: "/dashboard/customers", icon: <PeopleAltIcon /> },
    { label: "Ulaz", path: "/dashboard/inbound", icon: <InputIcon /> },
    { label: "Prodaja", path: "/dashboard/sales", icon: <ShoppingCartIcon /> },
];

const PAGE_TITLES: Record<string, string> = {
    "/dashboard/products": "Proizvodi",
    "/dashboard/inbound": "Ulaz",
    "/dashboard/customers": "Kupci",
    "/dashboard/sales": "Prodaja",
};

export default function Dashboard() {
    const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
    const [isDisplayNameOpen, setIsDisplayNameOpen] = useState<boolean>(false);

    const { user, setUser } = useAuthStore();
    const { pathname } = useLocation();
    const pageTitle = PAGE_TITLES[pathname] ?? "";
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        setUser(null);
        navigate("/");
    };

    const getInitials = (name: string) => {
        return name.split(" ").slice(0, 2).map(s => s[0]).join("").toUpperCase();
    };

    return (
        <Box className="layout-root">
            <Box
                className={`sb-overlay${isDrawerOpen ? " visible" : ""}`}
                onClick={() => setIsDrawerOpen(false)}
            />

            <Box className="mobile-topbar">
                <Box className="mobile-ham">
                    <IconButton
                        size="small"
                        className="sb-toggle-btn"
                        onClick={() => setIsDrawerOpen((value) => !value)}
                    >
                        <MenuIcon />
                    </IconButton>
                </Box>
                <span className="mobile-topbar-title">{pageTitle}</span>
            </Box>

            <Box component="aside" className={`sidebar${isDrawerOpen ? " open" : ""}`}>
                <Box className="sb-brand">
                    <img src="/aestra-icon-192.png" alt="Aestra" className="sb-logo-img" />
                    <Typography className="sb-brand-name">Aestra</Typography>
                    <Box
                        className="sb-close-btn"
                        onClick={() => setIsDrawerOpen(false)}
                    >
                        <CloseIcon />
                    </Box>
                </Box>

                <Box className="sb-nav">
                    <Typography className="sb-section">Meni</Typography>
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `sb-item${isActive ? " active" : ""}`}
                            onClick={() => setIsDrawerOpen(false)}
                        >
                            <span className="sb-item-icon">{item.icon}</span>
                            <span className="sb-item-label">{item.label}</span>
                        </NavLink>
                    ))}
                </Box>

                <Box className="sb-footer">
                    <Box className="sb-avatar">
                        {user?.displayName ? getInitials(user.displayName) : <PersonIcon />}
                    </Box>
                    <Box className="sb-user-info">
                        <Box className="sb-user-name-row">
                            <span className="sb-user-name">{user?.displayName ?? user?.email}</span>
                            <Tooltip title="Izmeni ime" placement="top">
                                <IconButton
                                    size="small"
                                    className="sb-edit-name"
                                    onClick={() => setIsDisplayNameOpen(true)}
                                >
                                    <EditIcon />
                                </IconButton>
                            </Tooltip>
                        </Box>
                        <span className="sb-user-email">{user?.email}</span>
                    </Box>
                    <Tooltip title="Odjava" placement={isDrawerOpen ? "top" : "right"}>
                        <IconButton
                            size="small"
                            className="sb-logout"
                            onClick={handleLogout}
                        >
                            <ExitToAppIcon />
                        </IconButton>
                    </Tooltip>
                </Box>

                <DisplayNameModal
                    open={isDisplayNameOpen}
                    onClose={() => setIsDisplayNameOpen(false)}
                />
            </Box>

            <Box component="main" className="layout-main">
                <Outlet />
            </Box>
        </Box>
    );
}