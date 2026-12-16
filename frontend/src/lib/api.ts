interface RequestOptions extends RequestInit {
  requireAuth?: boolean;
}

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { requireAuth = true, headers: customHeaders, ...fetchOptions } = options;
  
  const headers = new Headers(customHeaders);
  if (!(fetchOptions.body instanceof FormData)) headers.set('Content-Type', 'application/json');

  if (requireAuth && typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  let response: Response;
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

  try {
    response = await fetch(`${baseUrl}${endpoint}`, {
      headers,
      ...fetchOptions,
    });
  } catch (err) {
    if (baseUrl.includes("localhost")) {
      const fallbackUrl = baseUrl.replace("localhost", "127.0.0.1");
      response = await fetch(`${fallbackUrl}${endpoint}`, {
        headers,
        ...fetchOptions,
      });
    } else {
      throw err;
    }
  }

  // Render's free plan answers with an HTML page while the API is waking up
  const json = await response.json().catch(() => null);
  if (!json && !response.ok) {
    throw new ApiError(response.status, 'The server is waking up. Please try again in a minute.');
  }

  if (!response.ok || (json && json.success === false)) {
    // Only a signed-in request with an expired token sends the user back to sign in
    if (response.status === 401 && typeof window !== 'undefined' && headers.has('Authorization')) {
      localStorage.removeItem('access_token');
      sessionStorage.removeItem('access_token');
      window.location.href = '/auth';
    }
    const errorMessage = json?.error || json?.detail || 'An unexpected error occurred';
    throw new ApiError(response.status, errorMessage, json?.details);
  }

  return json.data !== undefined ? json.data : json;
}

export const api = {
  get: <T>(endpoint: string, options?: RequestOptions) => 
    fetchApi<T>(endpoint, { ...options, method: 'GET' }),
    
  post: <T>(endpoint: string, data: unknown, options?: RequestOptions) => 
    fetchApi<T>(endpoint, { 
      ...options, 
      method: 'POST',
      body: JSON.stringify(data)
    }),
    
  put: <T>(endpoint: string, data: unknown, options?: RequestOptions) => 
    fetchApi<T>(endpoint, { 
      ...options, 
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    
  delete: <T>(endpoint: string, options?: RequestOptions) => 
    fetchApi<T>(endpoint, { ...options, method: 'DELETE' }),

  upload: <T>(endpoint: string, form: FormData, options?: RequestOptions) =>
    fetchApi<T>(endpoint, { ...options, method: 'POST', body: form }),
};

/** Readable message from anything thrown, for toasts and inline errors */
export function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'string' && err) return err;
  return fallback;
}
