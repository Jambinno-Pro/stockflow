const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5250/api";

export type Supplier = {
  id: number;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  createdAt: string;
  productCount: number;
};

export type CreateSupplierPayload = {
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
};

export type UpdateSupplierPayload = {
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
};

type ApiError = {
  message?: string;
};

function getAuthHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (typeof window !== "undefined") {
    const token = sessionStorage.getItem("stockflow_access_token");

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  return headers;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorMessage = "Something went wrong.";

    try {
      const error: ApiError = await response.json();

      if (error.message) {
        errorMessage = error.message;
      }
    } catch {
      // Ignore JSON parsing errors
    }

    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// GET all suppliers
export async function getSuppliers(): Promise<Supplier[]> {
  const response = await fetch(`${API_URL}/suppliers`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  return handleResponse<Supplier[]>(response);
}

// GET supplier by ID
export async function getSupplier(id: number): Promise<Supplier> {
  const response = await fetch(`${API_URL}/suppliers/${id}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  return handleResponse<Supplier>(response);
}

// CREATE supplier
export async function createSupplier(
  data: CreateSupplierPayload,
): Promise<Supplier> {
  const response = await fetch(`${API_URL}/suppliers`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  return handleResponse<Supplier>(response);
}

// UPDATE supplier
export async function updateSupplier(
  id: number,
  data: UpdateSupplierPayload,
): Promise<void> {
  const response = await fetch(`${API_URL}/suppliers/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  await handleResponse<void>(response);
}

// DELETE supplier
export async function deleteSupplier(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/suppliers/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  await handleResponse<void>(response);
}
