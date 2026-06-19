import { useState } from "react";
import { useNavigate, NavLink, Outlet } from "react-router-dom";

//Services
import { logout } from "../../services/authService";

//Store
import useAuthStore from "../../store/useAuthStore";

//Material-UI
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import {
    Menu as MenuIcon,
    Close as CloseIcon,
    AutoAwesome as AutoAwesomeIcon,
    Input as InputIcon,
    Inventory as InventoryIcon,
    ExitToApp as ExitToAppIcon,
    Person as PersonIcon
} from "@mui/icons-material";

import "./Dashboard.css";

const navItems = [
    { label: "Proizvodi", path: "/dashboard/products", icon: <InventoryIcon /> },
    { label: "Ulaz", path: "/dashboard/inbound", icon: <InputIcon /> }
];

export default function Dashboard() {
    const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

    const { user, setUser } = useAuthStore();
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
            {isDrawerOpen && (
                <Box
                    className="sb-overlay"
                    onClick={() => setIsDrawerOpen(false)}
                />
            )}

            <Box component="aside" className={`sidebar${isDrawerOpen ? " open" : ""}`}>
                <Box className="sb-toggle-wrap">
                    <IconButton
                        size="small"
                        className="sb-toggle-btn"
                        onClick={() => setIsDrawerOpen((value) => !value)}
                    >
                        <MenuIcon />
                    </IconButton>
                </Box>

                <Box className="sb-brand">
                    <Box className="sb-logo">
                        <AutoAwesomeIcon />
                    </Box>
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
                        <span className="sb-user-name">{user?.displayName ?? user?.email}</span>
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
            </Box>

            <Box component="main" className="layout-main">
                <Outlet />
            </Box>
        </Box>
    );
}