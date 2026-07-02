import apiClient from "./apiClient.js";

export async function listWorkspaces() {
  const response = await apiClient.get("/workspaces");
  return response.data;
}

export async function createWorkspace(values) {
  const response = await apiClient.post("/workspaces", values);
  return response.data;
}
