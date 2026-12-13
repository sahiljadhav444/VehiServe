import { useState, useCallback, useEffect, useRef } from "react";
import { getMyBookings } from "@/services/bookingApi";
import { getToken } from "@/services/api";

const buildNotifications = (bookings) => {
  const notifications = [];

  bookings.forEach((b) => {
    if (b.status === "Completed") {
      notifications.push({
        id: `complete-${b.id}`,
        message: `Your ${b.serviceName || "service"} for ${b.vehicleName || b.vehicleType || "vehicle"} is completed!`,
        time: b.completedAt || b.createdAt,
        type: "success",
      });
    }
    if (b.status === "Cancelled") {
      notifications.push({
        id: `cancel-${b.id}`,
        message: `Booking for ${b.vehicleName || b.vehicleType || "vehicle"} was cancelled.`,
        time: b.cancelledAt || b.createdAt,
        type: "info",
      });
    }
    if (b.status === "Rejected") {
      notifications.push({
        id: `reject-${b.id}`,
        message: `Booking for ${b.vehicleName || b.vehicleType || "vehicle"} was rejected by the service centre.`,
        time: b.createdAt,
        type: "info",
      });
    }
    if (b.status === "Accepted" || b.status === "On the Way") {
      notifications.push({
        id: `progress-${b.id}-${b.status}`,
        message: `Service for ${b.vehicleName || b.vehicleType || "vehicle"} is now ${b.status.toLowerCase()}.`,
        time: b.createdAt,
        type: "info",
      });
    }
    notifications.push({
      id: `booked-${b.id}`,
      message: `Booking confirmed for ${b.serviceName || "service"} on ${b.selectedDate || "scheduled date"}.`,
      time: b.createdAt,
      type: "success",
    });
  });

  return notifications.sort((a, b) => new Date(b.time) - new Date(a.time));
};

/**
 * Notifications are derived from the bookings stored in PostgreSQL.
 * "Seen" state is kept in memory for the current session only.
 */
export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [seenIds, setSeenIds] = useState([]);
  const mounted = useRef(true);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setNotifications([]);
      return;
    }
    try {
      const bookings = await getMyBookings();
      if (mounted.current) setNotifications(buildNotifications(bookings));
    } catch {
      if (mounted.current) setNotifications([]);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    refresh();
    const interval = setInterval(refresh, 15000);
    return () => {
      mounted.current = false;
      clearInterval(interval);
    };
  }, [refresh]);

  const unseenCount = notifications.filter((n) => !seenIds.includes(n.id)).length;

  const markAllSeen = useCallback(() => {
    setSeenIds(notifications.map((n) => n.id));
  }, [notifications]);

  return { notifications, unseenCount, markAllSeen, refresh };
};
