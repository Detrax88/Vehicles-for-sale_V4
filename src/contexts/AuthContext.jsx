import { createContext, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);

function parseJwt(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  // authFetch jelzi, ha a refresh token is lejárt
  useEffect(() => {
    const onForcedLogout = () => setToken(null);
    window.addEventListener("auth:logout", onForcedLogout);
    return () => window.removeEventListener("auth:logout", onForcedLogout);
  }, []);

  const login = (access, refresh) => {
    localStorage.setItem("token", access);
    if (refresh) localStorage.setItem("refresh", refresh);
    setToken(access);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("refresh");
    setToken(null);
  };

  const user = useMemo(() => (token ? parseJwt(token) : null), [token]);

  const isStaff = user?.is_staff === true;
  const isSuperuser = user?.is_superuser === true;
  const username = user?.username ?? null;

  // Ugyanazt a szabályt követi, mint a backend view_des_id nézete:
  // staff vagy az autó tulajdonosa (az owner a SerDes-ben felhasználónév).
  const canManageCar = (car) => {
    if (!user || !car) return false;
    return isStaff || (!!username && car.owner === username);
  };

  const value = {
    isLoggedIn: !!token,
    username,
    isStaff,
    isSuperuser,
    canManageCar,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}