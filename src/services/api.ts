// Real-world API Service Layer for NARI-SHIELD 360

const TOKEN_KEY = 'nari_shield_token';

export const authStorage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  removeToken: () => localStorage.removeItem(TOKEN_KEY),
};

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = authStorage.getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // If not FormData, default to application/json
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      ...options,
      headers,
    });
  } catch (networkErr: any) {
    throw new Error(
      networkErr?.message && networkErr.message !== 'Failed to fetch'
        ? networkErr.message
        : 'Unable to reach NARI-SHIELD server. Please ensure both frontend and backend servers are running.'
    );
  }

  if (!response.ok) {
    let errorMsg = `API Error ${response.status}: ${response.statusText}`;
    try {
      const text = await response.text();
      if (text) {
        try {
          const errData = JSON.parse(text);
          if (errData && errData.error) errorMsg = errData.error;
        } catch {
          errorMsg = text.slice(0, 200);
        }
      } else if (response.status === 500 || response.status === 502) {
        errorMsg = 'Backend server is unavailable on http://localhost:5000. Please start both servers using RUN.bat.';
      }
    } catch (e) {
      // ignore body read error
    }
    throw new Error(errorMsg);
  }

  return response.json();
}

export const api = {
  // Auth
  auth: {
    register: (data: { email: string; password: string; fullName: string; phone?: string; bloodGroup?: string }) =>
      request<{ message: string; token: string; user: any }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    login: (data: { email: string; password: string }) =>
      request<{ message: string; token: string; user: any }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    me: () => request<{ user: any }>('/api/auth/me'),
    updateProfile: (data: { fullName?: string; phone?: string; stealthPin?: string }) =>
      request<{ message: string; user: any }>('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    forgotPassword: (email: string) =>
      request<{ message: string; resetCode: string; token: string; email: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),
    resetPassword: (data: { email: string; resetCode: string; newPassword: string }) =>
      request<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },

  // Emergency Contacts
  contacts: {
    getAll: () => request<{ contacts: any[] }>('/api/contacts'),
    create: (data: {
      name: string;
      phone: string;
      relationship?: string;
      isPrimary?: boolean;
      notifySMS?: boolean;
      notifyCall?: boolean;
      notifyWhatsApp?: boolean;
    }) =>
      request<{ message: string; contact: any }>('/api/contacts', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request<{ message: string }>(`/api/contacts/${id}`, {
        method: 'DELETE',
      }),
  },

  // She-Vault Evidence
  vault: {
    getAll: () => request<{ items: any[] }>('/api/vault'),
    upload: (formData: FormData) =>
      request<{ message: string; item: any }>('/api/vault/upload', {
        method: 'POST',
        body: formData,
      }),
    delete: (id: string) =>
      request<{ message: string }>(`/api/vault/${id}`, {
        method: 'DELETE',
      }),
  },

  // Cyber Threat AI
  threats: {
    getAll: () => request<{ threats: any[] }>('/api/threats'),
    analyze: (data: { text: string; sender?: string }) =>
      request<{ analysis: any }>('/api/threats/analyze', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },

  // Healthcare & Medical Profile
  medical: {
    get: () => request<{ profile: any }>('/api/medical'),
    update: (profile: any) =>
      request<{ message: string }>('/api/medical', {
        method: 'PUT',
        body: JSON.stringify(profile),
      }),
  },

  // Incidents & SOS
  incidents: {
    getAll: () => request<{ incidents: any[] }>('/api/incidents'),
    triggerSOS: (data: {
      silent?: boolean;
      triggerSource?: string;
      latitude?: number;
      longitude?: number;
      address?: string;
      riskScore?: number;
      notes?: string;
    }) =>
      request<{ message: string; incident: any }>('/api/incidents/sos', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    resolve: (id: string, notes?: string) =>
      request<{ message: string }>(`/api/incidents/${id}/resolve`, {
        method: 'PUT',
        body: JSON.stringify({ notes }),
      }),
  },

  // Timeline
  timeline: {
    getAll: () => request<{ events: any[] }>('/api/timeline'),
    create: (data: { title: string; type?: string; severity?: string; description: string; locationSnapshot?: string }) =>
      request<{ event: any }>('/api/timeline', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },

  // Notifications
  notifications: {
    getAll: () => request<{ notifications: any[] }>('/api/notifications'),
    markRead: (id: string) =>
      request<{ message: string }>(`/api/notifications/${id}/read`, {
        method: 'PUT',
      }),
    clearAll: () =>
      request<{ message: string }>('/api/notifications/clear', {
        method: 'DELETE',
      }),
  },

  // Settings
  settings: {
    get: () => request<{ settings: any }>('/api/settings'),
    update: (data: any) =>
      request<{ message: string }>('/api/settings', {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
  },

  // Real Geo & Routing
  geo: {
    reverseGeocode: (lat: number, lng: number) =>
      request<{ displayName: string; address: any }>(`/api/geo/reverse?lat=${lat}&lng=${lng}`),
    search: (query: string) =>
      request<{ results: { name: string; lat: number; lng: number }[] }>(`/api/geo/search?q=${encodeURIComponent(query)}`),
    getRoute: (fromLat: number, fromLng: number, toLat: number, toLng: number) =>
      request<{
        distanceKm: number;
        durationMins: number;
        coordinates: [number, number][];
        steps: { instruction: string; distanceMeters: number }[];
      }>(`/api/geo/route?fromLat=${fromLat}&fromLng=${fromLng}&toLat=${toLat}&toLng=${toLng}`),
    getSafeHavens: (lat: number, lng: number, radius = 5000) =>
      request<{ havens: any[] }>(`/api/geo/safe-havens?lat=${lat}&lng=${lng}&radius=${radius}`),
  },

  // Dashboard Stats
  stats: {
    getStats: () =>
      request<{
        activeIncidentsCount: number;
        totalContactsCount: number;
        totalVaultCount: number;
        totalThreatsCount: number;
        unreadNotificationsCount: number;
        recentActivity: any[];
      }>('/api/stats'),
  },
};
