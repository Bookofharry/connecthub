import apiClient from "./apiClient.js";

export async function listChannels(workspaceId) {
  const response = await apiClient.get(`/workspaces/${workspaceId}/channels`);
  return response.data;
}

export async function createChannel(workspaceId, values) {
  const response = await apiClient.post(
    `/workspaces/${workspaceId}/channels`,
    values
  );
  return response.data;
}
