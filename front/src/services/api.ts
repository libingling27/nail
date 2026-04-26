const API_BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('nail_ai_token');
}

function setToken(token: string) {
  localStorage.setItem('nail_ai_token', token);
}

function clearToken() {
  localStorage.removeItem('nail_ai_token');
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401) {
    clearToken();
    localStorage.removeItem('nail_ai_user');
    window.location.href = '/login';
    throw new Error('登录已过期，请重新登录');
  }

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || '请求失败');
  }
  return data as T;
}

export const authApi = {
  login: async (email: string, password: string, role: string) => {
    const data = await request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, role }),
    });
    setToken(data.token);
    return data;
  },

  register: async (username: string, email: string, password: string, phone: string) => {
    const data = await request<{ token: string; user: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password, phone }),
    });
    setToken(data.token);
    return data;
  },

  getMe: () => request<{ user: any }>('/auth/me'),
};

export const detectionApi = {
  analyze: async (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return request<{ result: any; allProbs: any }>('/detection/analyze', {
      method: 'POST',
      body: formData,
    });
  },

  getImageUrl: (recordId: number) => `/api/detection/image/${recordId}`,
};

export const reportsApi = {
  getReports: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request<{ reports: any[]; total: number; summary: any }>(`/reports?${qs}`);
  },

  getReport: (id: number) => request<{ report: any }>(`/reports/${id}`),
};

export const dashboardApi = {
  getStats: () => request<any>('/dashboard/stats'),
  getTrend: (days = 7) => request<{ trend: any[] }>(`/dashboard/trend?days=${days}`),
  getRecentReports: () => request<{ reports: any[] }>('/dashboard/recent-reports'),
  getDiseaseDistribution: () => request<{ distribution: any[] }>('/dashboard/disease-distribution'),
};

export const diseasesApi = {
  getAll: () => request<{ diseases: any[] }>('/diseases'),
  getOne: (slug: string) => request<{ disease: any }>(`/diseases/${slug}`),
};

export const consultationApi = {
  getExperts: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request<{ experts: any[] }>(`/consultation/experts?${qs}`);
  },
  book: (data: { expertId: string; date: string; timeSlot: string; symptoms: string }) =>
    request<{ message: string; consultation: any }>('/consultation/book', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getMyConsultations: () => request<{ consultations: any[] }>('/consultation/my'),
  getSpecialties: () => request<{ specialties: string[] }>('/consultation/specialties'),
};

export const adminApi = {
  getUsers: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request<{ users: any[]; stats: any }>(`/admin/users?${qs}`);
  },
  getUserDetail: (id: number) => request<{ user: any; recentDetections: any[] }>(`/admin/users/${id}`),
  toggleRole: (id: number, role: string) =>
    request<{ user: any }>(`/admin/users/${id}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    }),
  deleteUser: (id: number) =>
    request<{ message: string }>(`/admin/users/${id}`, { method: 'DELETE' }),
};
