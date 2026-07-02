import apiClient from "./apiClient.js";

export async function listChannelMessages(channelId) {
  const response = await apiClient.get(`/channels/${channelId}/messages`);
  return response.data;
}

export async function createChannelMessage(channelId, values) {
  const response = await apiClient.post(`/channels/${channelId}/messages`, values);
  return response.data;
}

export async function updateMessage(messageId, values) {
  const response = await apiClient.patch(`/messages/${messageId}`, values);
  return response.data;
}

export async function deleteMessage(messageId) {
  const response = await apiClient.delete(`/messages/${messageId}`);
  return response.data;
}
