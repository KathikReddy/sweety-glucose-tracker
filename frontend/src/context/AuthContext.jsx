import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const token = sessionStorage.getItem("sweety_token");

      try {
        if (token) {
          const { data } = await api.get("/auth/me");
          if (active) setUser(data.user);
        }
      } catch {
        sessionStorage.removeItem("sweety_token");
      } finally {
        if (active) setLoading(false);
      }
    };

    const unauthorized = () => setUser(null);

    window.addEventListener(
      "sweety:unauthorized",
      unauthorized
    );

    restoreSession();

    return () => {
      active = false;
      window.removeEventListener(
        "sweety:unauthorized",
        unauthorized
      );
    };
  }, []);

  const authenticate = async (endpoint, credentials) => {
    const { data } = await api.post(endpoint, credentials);

    sessionStorage.setItem("sweety_token", data.token);
    setUser(data.user);

    return data.user;
  };

  const login = (credentials) =>
    authenticate("/auth/login", credentials);

  const register = (credentials) =>
    authenticate("/auth/register", credentials);

  const logout = () => {
    sessionStorage.removeItem("sweety_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);