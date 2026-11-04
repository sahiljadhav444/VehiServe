import api from "./api";

export const listUsers = () => api.get("/admin/users").then((r) => r.data);
export const deleteUser = (id) => api.delete(`/admin/users/${id}`).then((r) => r.data);
export const getStats = () => api.get("/admin/stats").then((r) => r.data);
export const listAllBookings = () => api.get("/admin/bookings").then((r) => r.data);

export default { listUsers, deleteUser, getStats, listAllBookings };
