import apiClient from "./apiClient.js";

export async function uploadAttachment(workspaceId, file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient.post(
    `/workspaces/${workspaceId}/uploads`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }
  );

  return response.data;
}
