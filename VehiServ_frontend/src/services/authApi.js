import api, { setToken, clearToken } from "./api";

export const login = async (email, password) => {
  const { data } = await api.post("/auth/login", { email, password });
  if (data?.token) setToken(data.token);
  return data;
};

export const registerUser = async (payload) => {
  const { data } = await api.post("/auth/register", payload);
  if (data?.token) setToken(data.token);
  return data;
};

export const registerServiceCenter = async (payload) => {
  const { data } = await api.post("/auth/service-center/register", payload);
  return data;
};

export const logout = () => {
  clearToken();
};

export default { login, registerUser, registerServiceCenter, logout };
