import { Navigate } from "react-router-dom";

//Store
import useAuthStore from "../../store/useAuthStore";

//Components
import Loader from "../custom/Loader/Loader";

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const { user, authLoading } = useAuthStore();

    if (authLoading) {
        return <Loader />;
    }

    if (!user) {
        return <Navigate to="/" replace />;
    }

    return children;
}