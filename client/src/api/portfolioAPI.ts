import axios from 'axios';
import type { Project } from '../types/project';

export type { Project };

const BASE_URL_PUBLIC = import.meta.env.DEV
  ? 'http://localhost:5001/api/public'
  : '/api/public';

export async function getProjects(): Promise<Project[]> {
  const res = await axios.get<Project[]>(`${BASE_URL_PUBLIC}/projects`);
  return res.data;
}

export async function getProjectById(id: string): Promise<Project> {
  const res = await axios.get<Project>(`${BASE_URL_PUBLIC}/projects/${id}`);
  return res.data;
}
