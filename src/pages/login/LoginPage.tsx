import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

//Services
import { login } from "../../services/authService";

//Store
import useAuthStore from "../../store/useAuthStore";

//Material-UI
import { Box, Button, CircularProgress, InputAdornment, TextField } from "@mui/material";
import {
    AutoAwesome as AutoAwesomeIcon,
    EmailOutlined as EmailOutlinedIcon,
    LockOutlined as LockOutlinedIcon
} from "@mui/icons-material";

import "./LoginPage.css";

export default function LoginPage() {
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    const { user, setUser } = useAuthStore();
    const navigate = useNavigate();

    if (user) return <Navigate to="/dashboard/products" replace />;

    const handleLogin = async () => {
        setError(null);
        setLoading(true);

        try {
            const loggedUser = await login(email, password);
            setUser(loggedUser);
            navigate("/dashboard/products");
        } catch {
            setError("Pogrešan email ili lozinka.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="login-stage">
            <Box className="login-card">
                <Box className="login-mark">
                    <AutoAwesomeIcon />
                </Box>
                <p className="login-brand">Aestra</p>

                <div className="login-field">
                    <span className="field-label">Email</span>
                    <TextField
                        type="email"
                        value={email}
                        size="small"
                        autoFocus
                        fullWidth
                        placeholder="ime@email.com"
                        onChange={(e) => setEmail(e.target.value)}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <EmailOutlinedIcon sx={{ fontSize: 18, color: "#9098ad" }} />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />
                </div>

                <div className="login-field">
                    <span className="field-label">Lozinka</span>
                    <TextField
                        type="password"
                        value={password}
                        size="small"
                        fullWidth
                        placeholder="••••••••"
                        onChange={(e) => setPassword(e.target.value)}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockOutlinedIcon sx={{ fontSize: 18, color: "#9098ad" }} />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />
                </div>

                {error && <Box className="login-error">{error}</Box>}

                <Button
                    variant="contained"
                    fullWidth
                    disabled={loading}
                    onClick={handleLogin}
                    sx={{ mt: 2 }}
                >
                    {loading
                        ? <CircularProgress size={19} sx={{ color: "rgba(255,255,255,.8)" }} />
                        : "Prijavite se"
                    }
                </Button>
            </Box>
        </main>
    );
}