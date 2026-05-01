import { createContext, useContext, useEffect, useState } from "react";
import { getMe, loginUser, registerUser } from "../api/authApi";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("edupredict_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("edupredict_token");
  });

  const [loading, setLoading] = useState(true);

  const isAuthenticated = Boolean(token && user);

  const login = async (payload) => {
    const data = await loginUser(payload);

    localStorage.setItem("edupredict_token", data.token);
    localStorage.setItem("edupredict_user", JSON.stringify(data.user));

    setToken(data.token);
    setUser(data.user);

    return data.user;
  };

  const register = async (payload) => {
    return await registerUser(payload);
  };

  const logout = () => {
    localStorage.removeItem("edupredict_token");
    localStorage.removeItem("edupredict_user");

    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      if (!token) return;

      const data = await getMe();
      localStorage.setItem("edupredict_user", JSON.stringify(data.user));
      setUser(data.user);
    } catch {
      logout();
    }
  };

  useEffect(() => {
    const init = async () => {
      await refreshUser();
      setLoading(false);
    };

    init();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};