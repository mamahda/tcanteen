import React, { createContext, useState, useEffect } from "react";
import { router } from "@inertiajs/react";

export const UserContext = createContext();

export const UserProvider = ({ children, initialUser = null }) => {
  const [user, setUser] = useState(() => {
    if (initialUser) return initialUser;
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        return JSON.parse(storedUser);
      } catch {
        return null;
      }
    }
    return null;
  });

  useEffect(() => {
    const removeListener = router.on("success", (event) => {
      const authUser = event.detail.page.props?.auth?.user ?? null;
      setUser(authUser);
      if (authUser) {
        localStorage.setItem("user", JSON.stringify(authUser));
      } else {
        localStorage.removeItem("user");
      }
    });

    return () => {
      removeListener();
    };
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
};
