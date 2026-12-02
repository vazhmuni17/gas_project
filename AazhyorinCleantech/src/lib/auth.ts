import { useState, useEffect } from "react";
import {
  generateCustomerId,
  generateConsumerNumber,
  setGasConnection,
  clearGasConnection,
  clearBookings,
} from "./gas-connection";
import { setWebsiteToken } from "./api";

export interface User {
  name: string;
  email: string;
  mobile: string;
  customerId?: string;
  phone?: string;
}

const AUTH_EVENT_NAME = "aazhyorin_auth_change";

export function getSessionUser(): User | null {
  if (typeof window === "undefined") return null;
  const data = localStorage.getItem("aazhyorin_auth_user");
  return data ? JSON.parse(data) : null;
}

export function loginSession(user: User, token?: string) {
  if (typeof window === "undefined") return;
  // Auto-assign a customer ID if not present
  const enrichedUser = {
    ...user,
    customerId: user.customerId || generateCustomerId(),
  };
  localStorage.setItem("aazhyorin_auth_user", JSON.stringify(enrichedUser));

  if (token) {
    setWebsiteToken(token);
  }

  // Set default active gas connection for demo purposes
  const existingGas = localStorage.getItem("aazhyorin_gas_connection");
  if (!existingGas) {
    setGasConnection({
      customerId: enrichedUser.customerId,
      consumerNumber: generateConsumerNumber(),
      status: "active",
      address: "123, Green Avenue, Coimbatore",
      connectionType: "Residential",
      appliedDate: new Date().toISOString().split("T")[0],
      approvedDate: new Date().toISOString().split("T")[0],
    });
  }

  window.dispatchEvent(new Event(AUTH_EVENT_NAME));
}

export function logoutSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("aazhyorin_auth_user");
  localStorage.removeItem("aazhyorin_token");
  clearGasConnection();
  clearBookings();
  window.dispatchEvent(new Event(AUTH_EVENT_NAME));
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Initial load on client
    setUser(getSessionUser());

    const handleAuthChange = () => {
      setUser(getSessionUser());
    };

    window.addEventListener(AUTH_EVENT_NAME, handleAuthChange);
    return () => {
      window.removeEventListener(AUTH_EVENT_NAME, handleAuthChange);
    };
  }, []);

  return {
    user,
    isAuthenticated: !!user,
    logout: logoutSession,
    login: loginSession,
  };
}
