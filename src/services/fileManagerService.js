
import { apiRequest, uploadFile, downloadResponse } from "./api";

export async function getFiles() {
  const response = await apiRequest("/api/files");
  return response.json();
}

export async function getAdminStats() {
  const response = await apiRequest("/api/admin/stats");
  return response.json();
}

export async function uploadStoredFile(file) {
  const response = await uploadFile(
    "/api/files/upload",
    [file],
    {},
    "file"
  );

  return response.json();
}

export async function downloadStoredFile(fileId, filename) {
  const response = await apiRequest(
    `/api/files/${fileId}/download`
  );

  return downloadResponse(response, filename);
}

export async function deleteStoredFile(fileId) {
  const response = await apiRequest(`/api/files/${fileId}`, {
    method: "DELETE"
  });

  return response.json();
}
