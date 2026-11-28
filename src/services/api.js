const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000"
).replace(/\/+$/, "");

export async function apiRequest(path, options = {}) {
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const headers = new Headers(options.headers || {});

  const token = localStorage.getItem("pdfwala_token");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;

    try {
      const data = await response.json();
      message = data.message || data.error || message;
    } catch {
      // Keep the HTTP error message.
    }

    throw new Error(message);
  }

  return response;
}

export async function uploadFile(
  path,
  files,
  fields = {},
  fileField = "files"
) {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append(fileField, file);
  });

  Object.entries(fields).forEach(([key, value]) => {
    formData.append(
      key,
      typeof value === "object" ? JSON.stringify(value) : String(value)
    );
  });

  return apiRequest(path, {
    method: "POST",
    body: formData
  });
}

export async function downloadResponse(response, filename) {
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export { API_BASE_URL };
