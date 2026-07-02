import apiClient from "./apiClient.js";

export async function listWorkspaceMembers(workspaceId) {
  const response = await apiClient.get(`/workspaces/${workspaceId}/members`);
  return response.data;
}

export async function inviteWorkspaceMember(workspaceId, values) {
  const response = await apiClient.post(
    `/workspaces/${workspaceId}/invites`,
    values
  );
  return response.data;
}

export async function removeWorkspaceMember(workspaceId, userId) {
  const response = await apiClient.delete(
    `/workspaces/${workspaceId}/members/${userId}`
  );
  return response.data;
}
