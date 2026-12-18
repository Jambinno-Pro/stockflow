const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5250/api";

export type AppSettings = {
  id: number;
  companyName: string;
  registrationNumber: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  email: string;
  phone: string;
  alternativePhone: string;
  website: string;
  updatedAt: string;
};

export type UpdateSettingsPayload = {
  companyName: string;
  registrationNumber: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  email: string;
  phone: string;
  alternativePhone: string;
  website: string;
};

type ApiError = {
  message?: string;
  title?: string;
};

function getAuthHeaders(): HeadersInit {
  const token = sessionStorage.getItem("stockflow_access_token");

  if (!token) {
    throw new Error("Please log in to access system settings.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMessage = "Failed to communicate with the API.";

    try {
      const error: ApiError = await response.json();
      errorMessage = error.message || error.title || errorMessage;
    } catch {
      const message = await response.text().catch(() => "");
      if (message) errorMessage = message;
    }

    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export async function getSettings(): Promise<AppSettings> {
  const response = await fetch(`${API_BASE_URL}/settings`, {
    method: "GET",
    headers: getAuthHeaders(),
    cache: "no-store",
  });

  return handleResponse<AppSettings>(response);
}

export async function updateSettings(
  payload: UpdateSettingsPayload,
): Promise<AppSettings> {
  const response = await fetch(`${API_BASE_URL}/settings`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  return handleResponse<AppSettings>(response);
}
