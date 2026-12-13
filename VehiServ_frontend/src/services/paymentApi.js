import api from "./api";

/**
 * Razorpay Payment API Client
 * Interfaces with backend endpoints to securely generate orders and verify payment signatures.
 */

export const createPaymentOrder = async (bookingId) => {
  const response = await api.post(`/payments/create-order/${bookingId}`);
  return response.data;
};

export const verifyPayment = async (payload) => {
  const response = await api.post("/payments/verify", payload);
  return response.data;
};

export default {
  createPaymentOrder,
  verifyPayment,
};
