import { useState, useEffect, useCallback } from "react";
import {
  getMyBookings,
  getScBookings,
  getAllBookings,
  cancelBookingApi,
  deleteBookingApi,
  payBooking,
  rateBooking,
  updateBookingStatusApi,
} from "@/services/bookingApi";
import { apiErrorMessage } from "@/services/api";

const loaders = {
  me: getMyBookings,
  centre: getScBookings,
  all: getAllBookings,
};

/**
 * All bookings live in PostgreSQL. This hook is a thin async view over the
 * backend — nothing is persisted in the browser.
 */
export const useBookings = (scope = "me") => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const load = loaders[scope] || getMyBookings;
    try {
      const data = await load();
      setBookings(data);
      setError("");
    } catch (err) {
      setBookings([]);
      setError(apiErrorMessage(err, "Could not load bookings."));
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    setLoading(true);
    refresh();
  }, [refresh]);

  const cancel = useCallback(async (id) => {
    try {
      await cancelBookingApi(id);
      await refresh();
      return true;
    } catch (err) {
      setError(apiErrorMessage(err, "Could not cancel this booking."));
      return false;
    }
  }, [refresh]);

  const remove = useCallback(async (id) => {
    try {
      await deleteBookingApi(id);
      await refresh();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not delete this booking."));
    }
  }, [refresh]);

  /** Calls PUT /bookings/{id}/pay and returns the updated booking row. */
  const updatePayment = useCallback(async (id, method) => {
    try {
      const updated = await payBooking(id, method);
      await refresh();
      return updated;
    } catch (err) {
      const message = apiErrorMessage(err, "Payment could not be recorded.");
      setError(message);
      throw new Error(message);
    }
  }, [refresh]);


  const updateRating = useCallback(async (id, rating, review) => {
    try {
      await rateBooking(id, rating, review);
      await refresh();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not save your review."));
    }
  }, [refresh]);

  const updateStatus = useCallback(async (id, status, extra) => {
    try {
      await updateBookingStatusApi(id, status, extra?.rejectedReason);
      await refresh();
    } catch (err) {
      setError(apiErrorMessage(err, "Could not update the booking status."));
    }
  }, [refresh]);

  return { bookings, loading, error, refresh, updateStatus, cancel, remove, updatePayment, updateRating };
};
