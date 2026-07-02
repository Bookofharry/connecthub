import apiClient from "./apiClient.js";

export async function register(values) {
  const response = await apiClient.post("/auth/register", {
    name: values.name,
    email: values.email,
    password: values.password
  });

  return response.data;
}

export async function login(values) {
  const response = await apiClient.post("/auth/login", {
    email: values.email,
    password: values.password
  });

  return response.data;
}
