import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";

//Services
import { subscribeToAuthState } from "./services/authService";

//Store
import useAuthStore from "./store/useAuthStore";

//Components
import ProtectedRoute from "./components/routing/ProtectedRoute";
import Dashboard from "./pages/dashboard/Dashboard";
import ProductsPage from "./pages/dashboard/products/ProductsPage";
import StockEntriesPage from "./pages/dashboard/stockEntries/StockEntriesPage";
import CustomersPage from "./pages/dashboard/customers/CustomersPage";
import SalesPage from "./pages/dashboard/sales/SalesPage";
import LoginPage from "./pages/login/LoginPage";

export default function App() {
    const { setUser, setAuthLoading } = useAuthStore();

    useEffect(() => {
        const unsubscribe = subscribeToAuthState((user) => {
            setUser(user);
            setAuthLoading(false);
        });

        return unsubscribe;
    }, [setUser, setAuthLoading]);

    return (
        <BrowserRouter>
            <ToastContainer position="top-right" autoClose={3000} />
            <Routes>
                <Route path="/" element={<LoginPage />} />
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<Navigate to="/dashboard/products" replace />} />
                    <Route path="products" element={<ProductsPage />} />
                    <Route path="inbound" element={<StockEntriesPage />} />
                    <Route path="customers" element={<CustomersPage />} />
                    <Route path="sales" element={<SalesPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    )
}