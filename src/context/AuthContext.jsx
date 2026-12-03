import {
    createContext,
    useContext,
    useState,
    useEffect,
} from "react";

import { getProfile } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    const isAuthenticated = !!user && !!token;

    // Restore session
    useEffect(() => {
        const controller = new AbortController();

        async function restoreSession() {
            const savedToken = localStorage.getItem("token");

            if (!savedToken) {
                setLoading(false);
                return;
            }

            try {
                const response = await getProfile(
                    savedToken,
                    controller.signal
                );

                const profile = response.data.user;

                setToken(savedToken);
                setUser(profile);
            } catch (error) {
                if (!controller.signal.aborted) {
                    localStorage.removeItem("token");
                    setToken(null);
                    setUser(null);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        restoreSession();

        return () => {
            controller.abort();
        };
    }, []);

    function login(userData, accessToken) {
        localStorage.setItem("token", accessToken);

        setUser(userData);
        setToken(accessToken);
    }

    function logout() {
        localStorage.removeItem("token");

        setUser(null);
        setToken(null);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                login,
                logout,
                isAuthenticated,
                loading,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}