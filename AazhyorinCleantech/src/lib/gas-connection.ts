import { useState, useEffect } from "react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type GasConnectionStatus = "active" | "pending" | "rejected" | "none";

export interface GasConnection {
  customerId: string;
  consumerNumber: string;
  status: GasConnectionStatus;
  address: string;
  connectionType: "Residential" | "Commercial" | "Industrial";
  appliedDate: string;
  approvedDate?: string;
}

export interface Booking {
  bookingId: string;
  customerId: string;
  consumerNumber: string;
  cylinderType: string;
  quantity: number;
  deliveryAddress: string;
  preferredDate: string;
  specialInstructions: string;
  status: "Confirmed" | "Delivered" | "Cancelled";
  paymentStatus: "Paid" | "Pending" | "Refunded";
  createdAt: string;
  estimatedDelivery: string;
}

/* ------------------------------------------------------------------ */
/*  Storage Keys                                                       */
/* ------------------------------------------------------------------ */

const GAS_KEY = "aazhyorin_gas_connection";
const BOOKINGS_KEY = "aazhyorin_bookings";
const GAS_EVENT = "aazhyorin_gas_change";
const BOOKINGS_EVENT = "aazhyorin_bookings_change";

/* ------------------------------------------------------------------ */
/*  Gas Connection CRUD                                                */
/* ------------------------------------------------------------------ */

export function getGasConnection(): GasConnection | null {
  if (typeof window === "undefined") return null;
  const data = localStorage.getItem(GAS_KEY);
  return data ? JSON.parse(data) : null;
}

export function setGasConnection(conn: GasConnection) {
  if (typeof window === "undefined") return;
  localStorage.setItem(GAS_KEY, JSON.stringify(conn));
  window.dispatchEvent(new Event(GAS_EVENT));
}

export function clearGasConnection() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(GAS_KEY);
  window.dispatchEvent(new Event(GAS_EVENT));
}

export function getGasConnectionStatus(): GasConnectionStatus {
  const conn = getGasConnection();
  return conn ? conn.status : "none";
}

/* ------------------------------------------------------------------ */
/*  Bookings CRUD                                                      */
/* ------------------------------------------------------------------ */

export function getBookings(): Booking[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(BOOKINGS_KEY);
  return data ? JSON.parse(data) : [];
}

export function addBooking(booking: Booking) {
  if (typeof window === "undefined") return;
  const existing = getBookings();
  existing.unshift(booking);
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(existing));
  window.dispatchEvent(new Event(BOOKINGS_EVENT));
}

export function updateBooking(bookingId: string, updates: Partial<Booking>) {
  if (typeof window === "undefined") return;
  const existing = getBookings();
  const idx = existing.findIndex((b) => b.bookingId === bookingId);
  if (idx !== -1) {
    existing[idx] = { ...existing[idx], ...updates };
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(existing));
    window.dispatchEvent(new Event(BOOKINGS_EVENT));
  }
}

export function clearBookings() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(BOOKINGS_KEY);
  window.dispatchEvent(new Event(BOOKINGS_EVENT));
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

export function generateBookingId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let id = "BK-";
  for (let i = 0; i < 8; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

export function generateEstimatedDelivery(fromDate?: string): string {
  const base = fromDate ? new Date(fromDate) : new Date();
  base.setDate(base.getDate() + 3);
  return base.toISOString().split("T")[0];
}

export function generateCustomerId(): string {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `AZH-${num}`;
}

export function generateConsumerNumber(): string {
  const num = Math.floor(1000000000 + Math.random() * 9000000000);
  return `CN${num}`;
}

/* ------------------------------------------------------------------ */
/*  Hooks                                                              */
/* ------------------------------------------------------------------ */

export function useGasConnection() {
  const [connection, setConnection] = useState<GasConnection | null>(null);

  useEffect(() => {
    setConnection(getGasConnection());

    const handler = () => {
      setConnection(getGasConnection());
    };

    window.addEventListener(GAS_EVENT, handler);
    return () => {
      window.removeEventListener(GAS_EVENT, handler);
    };
  }, []);

  return {
    connection,
    status: connection ? connection.status : ("none" as GasConnectionStatus),
    hasActiveConnection: connection?.status === "active",
  };
}

export function useBookings() {
  const [bookings, setBookingsState] = useState<Booking[]>([]);

  useEffect(() => {
    setBookingsState(getBookings());

    const handler = () => {
      setBookingsState(getBookings());
    };

    window.addEventListener(BOOKINGS_EVENT, handler);
    return () => {
      window.removeEventListener(BOOKINGS_EVENT, handler);
    };
  }, []);

  return { bookings };
}
