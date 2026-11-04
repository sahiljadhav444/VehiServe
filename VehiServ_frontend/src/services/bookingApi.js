import api from "./api";

/**
 * Maps a backend BookingResponse (PostgreSQL row) onto the shape the existing
 * UI components already expect. No data is cached in the browser.
 */
export const toUiBooking = (b) => ({
  id: b.id,
  vehicleType: b.vehicleType,
  vehicleName: b.vehicleName,
  vehicleNumber: b.vehicleNumber,
  selectedService: b.serviceId,
  serviceName: b.serviceName,
  basePrice: b.basePrice,
  selectedDate: b.scheduledDate,
  selectedTime: b.scheduledTime || "",
  pickupAddress: b.pickupAddress,
  isQuickService: !!b.quickService,
  customerName: b.customerName,
  customerPhone: b.customerPhone,
  customerEmail: b.customerEmail,
  centre: b.serviceCenterId
    ? { id: b.serviceCenterId, name: b.serviceCenterName, phone: b.serviceCenterPhone }
    : null,
  status: b.status,
  paymentStatus: b.paymentStatus === "paid" ? "Paid" : "Pending",
  paymentMethod: b.paymentMethod,
  razorpayOrderId: b.razorpayOrderId,
  razorpayPaymentId: b.razorpayPaymentId,
  totalAmount: b.totalAmount,
  rating: b.rating,
  review: b.review,
  rejectedReason: b.rejectedReason,
  createdAt: b.createdAt,
  completedAt: b.completedAt,
  cancelledAt: b.cancelledAt,
});

export const createBooking = (payload) =>
  api.post("/bookings", payload).then((r) => toUiBooking(r.data));

export const getMyBookings = () =>
  api.get("/bookings/me").then((r) => r.data.map(toUiBooking));

export const cancelBookingApi = (id) =>
  api.put(`/bookings/${id}/cancel`).then((r) => toUiBooking(r.data));

export const deleteBookingApi = (id) => api.delete(`/bookings/${id}`).then(() => true);

export const rateBooking = (id, rating, review) =>
  api.put(`/bookings/${id}/rating`, { rating, review }).then((r) => toUiBooking(r.data));

export const payBooking = (id, method) =>
  api.put(`/bookings/${id}/payment`, { method }).then((r) => toUiBooking(r.data));

// Service-centre owner
export const getScBookings = () =>
  api.get("/service-center/bookings").then((r) => r.data.map(toUiBooking));

export const updateBookingStatusApi = (id, status, reason) =>
  api
    .put(`/service-center/bookings/${id}/status`, { status, reason })
    .then((r) => toUiBooking(r.data));

// Platform admin
export const getAllBookings = () =>
  api.get("/admin/bookings").then((r) => r.data.map(toUiBooking));

export default {
  createBooking,
  getMyBookings,
  cancelBookingApi,
  deleteBookingApi,
  rateBooking,
  payBooking,
  getScBookings,
  updateBookingStatusApi,
  getAllBookings,
};
