import axios from 'axios';
import type { SiteProfile } from '../types/profile';
import type { Project } from '../types/project';

export type { Project, SiteProfile };

const BASE_URL_PUBLIC = import.meta.env.DEV
  ? 'http://localhost:5001/api/public'
  : '/api/public';

export async function getProfile(): Promise<SiteProfile> {
  const res = await axios.get<SiteProfile>(`${BASE_URL_PUBLIC}/profile`);
  return res.data;
}

export async function getProjects(): Promise<Project[]> {
  const res = await axios.get<Project[]>(`${BASE_URL_PUBLIC}/projects`);
  return res.data;
}

export async function getProjectById(id: string): Promise<Project> {
  const res = await axios.get<Project>(`${BASE_URL_PUBLIC}/projects/${id}`);
  return res.data;
}
