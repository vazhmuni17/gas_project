const API_BASE_URL = (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_BASE_URL) || 'http://localhost:8082/api/v1';

export function getWebsiteToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('aazhyorin_token');
}

export function setWebsiteToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('aazhyorin_token', token);
}

export function removeWebsiteToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('aazhyorin_token');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getWebsiteToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Handle 401 Unauthorized — session expired or invalid token
  if (response.status === 401) {
    removeWebsiteToken();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('aazhyorin_auth_user');
    }
    const err = new Error('SESSION_EXPIRED');
    (err as any).status = 401;
    throw err;
  }

  const json = await response.json().catch(() => ({}));

  if (!response.ok || (json && json.success === false)) {
    throw new Error(json?.message || `API Request Failed (${response.status})`);
  }

  return json.data as T;
}

export const websiteApi = {
  // Auth
  login: async (usernameOrEmail: string, password: string) => {
    const data = await request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ usernameOrEmail, password }),
    });
    if (data.accessToken) {
      setWebsiteToken(data.accessToken);
    }
    return data;
  },

  register: async (payload: {
    name: string;
    email: string;
    mobile: string;
    password: string;
    address?: string;
    city?: string;
    pincode?: string;
  }) => {
    const data = await request<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data;
  },

  getMe: () => request<any>('/auth/me'),

  // Connection Applications
  submitConnection: (payload: any) =>
    request<any>('/connections', {
      method: 'POST',
      body: JSON.stringify({ source: 'WEBSITE', ...payload }),
    }),

  // Cylinder Catalog
  getCylinders: () => request<any[]>('/cylinders'),

  // Cylinder Bookings
  bookCylinderRefill: (payload: any) =>
    request<any>('/cylinder-bookings', {
      method: 'POST',
      body: JSON.stringify({ source: 'WEBSITE', ...payload }),
    }),
  getBookings: (customerId: string) => request<any[]>(`/cylinder-bookings?customerId=${customerId}`),
  cancelBooking: (id: string) => request<any>(`/cylinder-bookings/${id}/cancel`, { method: 'POST' }),

  // Plastic Waste Pickup
  schedulePlasticPickup: (payload: any) =>
    request<any>('/pickups', {
      method: 'POST',
      body: JSON.stringify({ source: 'WEBSITE', ...payload }),
    }),
  getPickups: (customerId: string) => request<any[]>(`/pickups?customerId=${customerId}`),
  cancelPickup: (id: string) => request<any>(`/pickups/${id}/cancel`, { method: 'POST' }),

  // Connections
  getConnections: () => request<any[]>('/connections'),

  // Public Reviews
  submitReview: (payload: any) =>
    request<any>('/reviews', {
      method: 'POST',
      body: JSON.stringify({ source: 'WEBSITE', ...payload }),
    }),
  getPublicReviews: () => request<any[]>('/reviews/public'),

  // Support Ticket
  submitSupportTicket: (payload: any) =>
    request<any>('/support-tickets', {
      method: 'POST',
      body: JSON.stringify({ source: 'WEBSITE', ...payload }),
    }),
  getSupportTickets: (query?: string | { customerId?: string; email?: string; phone?: string }) => {
    let q = '';
    if (typeof query === 'string' && query.trim()) {
      const clean = encodeURIComponent(query.trim());
      q = `?customerId=${clean}&email=${clean}&phone=${clean}`;
    } else if (query && typeof query === 'object') {
      const parts: string[] = [];
      if (query.customerId) parts.push(`customerId=${encodeURIComponent(query.customerId)}`);
      if (query.email) parts.push(`email=${encodeURIComponent(query.email)}`);
      if (query.phone) parts.push(`phone=${encodeURIComponent(query.phone)}`);
      if (parts.length > 0) q = `?${parts.join('&')}`;
    }
    return request<any[]>(`/support-tickets${q}`);
  },
  deleteSupportTicket: (id: string) =>
    request<any>(`/support-tickets/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => null),

  // Partner Applications
  submitPartnerApplication: (payload: any) =>
    request<any>('/partner-applications', {
      method: 'POST',
      body: JSON.stringify({ source: 'WEBSITE', ...payload }),
    }),

  // Public CMS
  getPublicFaqs: () => request<any[]>('/cms/faqs'),
  getPublicPromotions: () => request<any[]>('/cms/promotions'),
};
