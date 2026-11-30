export type ProjectStatus = 'completed' | 'ongoing' | 'archived';
export type MediaType = 'image' | 'video';

export interface Project {
  id: string;
  projectName: string;
  description: string;
  techStack: string[];
  status: ProjectStatus;
  repoUrl: string | null;
  mediaUrl: string | null;
  mediaType: MediaType;
}

export type ProjectPayload = Omit<Project, 'id'>;
export type PartialProjectPayload = Partial<ProjectPayload>;

export interface UploadResponse {
  mediaUrl: string;
  mediaType: MediaType;
  originalName: string;
}
