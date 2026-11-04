import api from "./api";

export const getMe = () => api.get("/users/me").then((r) => r.data);
export const updateMe = (payload) => api.put("/users/me", payload).then((r) => r.data);

export default { getMe, updateMe };
