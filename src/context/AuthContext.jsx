import React, { createContext, useState } from "react";
import API, { getApiError } from "../services/api";

export const AuthContext = createContext();

const isTokenExpired = (token) => {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
    return payload.exp ? payload.exp * 1000 < Date.now() : false;
  } catch {
    return true;
  }
};
const ROLE_CLAIM =
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

const getRoles = (token) => {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
    const roles = payload[ROLE_CLAIM] ?? payload.role ?? [];
    return Array.isArray(roles) ? roles : [roles];
  } catch {
    return [];
  }
};

const readStoredAuth = () => {
  const token = localStorage.getItem("token") || "";
  if (!token || isTokenExpired(token)) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return { token: "", user: null };
  }
  try {
    const saved = localStorage.getItem("user");
    return { token, user: saved ? JSON.parse(saved) : null };
  } catch {
    return { token, user: null };
  }
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(readStoredAuth);

  const login = async (email, password) => {
    try {
      const { data } = await API.post("/auth/login", { email, password });
      const authToken = data.token || data.Token;

      if (!authToken) {
        return { success: false, message: "رد غير متوقع من السيرفر" };
      }

      const userData = {
        email: data.email || email,
        name: data.username || data.fullName || email.split("@")[0],
      };

      localStorage.setItem("token", authToken);
      localStorage.setItem("user", JSON.stringify(userData));
      setAuth({ token: authToken, user: userData });

      return { success: true };
    } catch (err) {
      if (!err.response) {
        return { success: false, message: "تعذر الاتصال بالسيرفر" };
      }
      return {
        success: false,
        status: err.response.status,
        message: getApiError(err, "بيانات الدخول غير صحيحة"),
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      await API.post("/auth/register", { fullName: name, email, password });
      return { success: true };
    } catch (err) {
      if (!err.response) {
        return { success: false, message: "تعذر الاتصال بالسيرفر" };
      }
      return {
        success: false,
        status: err.response.status,
        message: getApiError(err, "فشل إنشاء الحساب"),
      };
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setAuth({ token: "", user: null });
  };

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        login,
        register,
        logout,
        isLoggedIn: !!auth.token,
        isAdmin: getRoles(auth.token).includes("admin"),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
