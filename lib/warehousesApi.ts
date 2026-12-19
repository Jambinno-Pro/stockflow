const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5250/api";

export type Warehouse = {
  id: number;
  name: string;
  code: string;
  address: string;
  city: string;
  country: string;
  createdAt: string;
  productCount: number;
};

export type CreateWarehousePayload = {
  name: string;
  code: string;
  address: string;
  city: string;
  country: string;
};

export type UpdateWarehousePayload = {
  name: string;
  code: string;
  address: string;
  city: string;
  country: string;
};

function getAccessToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return sessionStorage.getItem("stockflow_access_token");
}

async function apiFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const token = getAccessToken();

  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMessage = `Request failed: ${response.status} ${response.statusText}`;

    try {
      const error = await response.json();

      errorMessage =
        error.message ||
        error.detail ||
        error.title ||
        (error.errors
          ? Object.values(error.errors).flat().join(" ")
          : errorMessage);
    } catch {
      // Keep the default HTTP error message.
    }

    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export async function getWarehouses(): Promise<Warehouse[]> {
  const response = await apiFetch("/warehouses");

  return handleResponse<Warehouse[]>(response);
}

export async function getWarehouse(id: number): Promise<Warehouse> {
  const response = await apiFetch(`/warehouses/${id}`);

  return handleResponse<Warehouse>(response);
}

export async function createWarehouse(
  data: CreateWarehousePayload,
): Promise<Warehouse> {
  const response = await apiFetch("/warehouses", {
    method: "POST",
    body: JSON.stringify(data),
  });

  return handleResponse<Warehouse>(response);
}

export async function updateWarehouse(
  id: number,
  data: UpdateWarehousePayload,
): Promise<void> {
  const response = await apiFetch(`/warehouses/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

  await handleResponse<void>(response);
}

export async function deleteWarehouse(id: number): Promise<void> {
  const response = await apiFetch(`/warehouses/${id}`, {
    method: "DELETE",
  });

  await handleResponse<void>(response);
}
