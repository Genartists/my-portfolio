import axios from 'axios';
import type { ResumeUploadResponse, SiteProfile } from '../types/profile';
import type {
  PartialProjectPayload,
  Project,
  ProjectPayload,
  UploadResponse,
} from '../types/project';

export type {
  PartialProjectPayload,
  Project,
  ProjectPayload,
  ResumeUploadResponse,
  SiteProfile,
  UploadResponse,
};

const BASE_URL_ADMIN = import.meta.env.DEV
  ? 'http://localhost:5001/api/admin'
  : '/api/admin';

const TOKEN_STORAGE_KEY = 'admin_token';

const api = axios.create({
  baseURL: BASE_URL_ADMIN,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    return Promise.reject(error);
  }
);

export async function verifySession(): Promise<boolean> {
  if (!localStorage.getItem(TOKEN_STORAGE_KEY)) return false;
  try {
    await api.get('/me');
    return true;
  } catch {
    return false;
  }
}

export async function getAllProjects(): Promise<Project[]> {
  const res = await api.get<Project[]>('/projects');
  return res.data;
}

export async function getProjectById(id: string): Promise<Project> {
  const res = await api.get<Project>(`/projects/${id}`);
  return res.data;
}

export async function createProject(payload: ProjectPayload): Promise<Project> {
  const res = await api.post<Project>('/projects', payload);
  return res.data;
}

export async function updateProject(
  id: string,
  payload: PartialProjectPayload
): Promise<Project> {
  const res = await api.patch<Project>(`/projects/${id}`, payload);
  return res.data;
}

export async function deleteProject(id: string): Promise<void> {
  await api.delete(`/projects/${id}`);
}

export async function uploadMedia(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post<UploadResponse>('/upload', formData);
  return res.data;
}

export async function uploadResumePdf(file: File): Promise<ResumeUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post<ResumeUploadResponse>('/upload-resume', formData);
  return res.data;
}

export async function getAdminProfile(): Promise<SiteProfile> {
  const res = await api.get<SiteProfile>('/profile');
  return res.data;
}

export async function updateAdminProfile(payload: SiteProfile): Promise<SiteProfile> {
  const res = await api.put<SiteProfile>('/profile', payload);
  return res.data;
}

export async function login(password: string): Promise<string> {
  const res = await axios.post<{ token: string }>(
    `${BASE_URL_ADMIN}/login`,
    { password }
  );
  const token = res.data.token;
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  return token;
}

export function logout(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export function isAuthenticated(): boolean {
  return Boolean(localStorage.getItem(TOKEN_STORAGE_KEY));
}
