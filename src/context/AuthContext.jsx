import React, { createContext, useState, useEffect, useContext } from "react";
import { login as apiLogin, logout as apiLogout } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing token
    const token = localStorage.getItem("token");
    if (token) {
      // Optimistically set user as logged in (or fetch profile if endpoint exists)
      // For now, we'll just assume validity or maybe decode username from token if it was JWT (it's not)
      // Or we can try to hit an endpoint.
      // Let's just set a flag for now.
      setUser({ username: "User" }); // Placeholder until we fetch real profile
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      await apiLogin(username, password);
      // Assuming data.token exists
      setUser({ username: username });
      return { success: true };
    } catch (error) {
      console.error("Login failed", error);
      return { success: false, error: "Invalid credentials" };
    }
  };

  const logout = () => {
    apiLogout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
