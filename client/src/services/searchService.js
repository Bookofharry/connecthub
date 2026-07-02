import apiClient from "./apiClient.js";

export async function searchWorkspace(workspaceId, query, type = "all") {
  const response = await apiClient.get(`/workspaces/${workspaceId}/search`, {
    params: {
      q: query,
      type
    }
  });

  return response.data;
}
