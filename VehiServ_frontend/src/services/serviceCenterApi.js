import api from "./api";

const toUiCentre = (c) => ({
  id: c.id,
  name: c.name,
  centreName: c.name,
  ownerName: c.ownerName,
  email: c.email,
  phone: c.phone,
  address: c.address,
  city: c.city,
  rating: c.rating,
  status: c.status,
});

export const listCentres = () =>
  api.get("/service-centers").then((r) => r.data.map(toUiCentre));
export const createCentre = (payload) =>
  api.post("/service-centers", payload).then((r) => toUiCentre(r.data));
export const updateCentre = (id, payload) =>
  api.put(`/service-centers/${id}`, payload).then((r) => toUiCentre(r.data));
export const deleteCentre = (id) => api.delete(`/service-centers/${id}`).then(() => true);

export const listRegistrations = (status = "all") =>
  api
    .get(`/admin/service-center-registrations?status=${status}`)
    .then((r) => r.data.map(toUiCentre));
export const approveRegistration = (id) =>
  api.put(`/admin/service-center-registrations/${id}/approve`).then((r) => toUiCentre(r.data));
export const rejectRegistration = (id, reason) =>
  api
    .put(`/admin/service-center-registrations/${id}/reject`, { reason })
    .then((r) => toUiCentre(r.data));

export default {
  listCentres,
  createCentre,
  updateCentre,
  deleteCentre,
  listRegistrations,
  approveRegistration,
  rejectRegistration,
};
