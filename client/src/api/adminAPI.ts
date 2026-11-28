import axios from "axios";

const BASE_URL = import.meta.env.DEV ? "http://localhost:5001/api/admin" : "";

export interface Project {
    id: string;
    projectName: string;
    description: string;
    techStack: string[];
    status: string;
    repoUrl: string;
    mediaUrl: string;
    mediaType: string;
}

export async function getProjects(): Promise<Project[]> {
    try {
        const res = await axios.get(`${BASE_URL}/projects`);
        return res.data;
    } catch (error) {
        console.error("Error fetching projects:", error);
        throw error;
    }
}

export async function createProject(project: Project): Promise<Project> {
    try {
        const res = await axios.post(`${BASE_URL}/projects`, project);
        return res.data;
    } catch (error) {
        console.error("Error creating project:", error);
        throw error;
    }
}

export async function updateProject(project: Partial<Project>): Promise<Project> {
    try {
        const res = await axios.put(`${BASE_URL}/projects/${project.id}`, project);
        return res.data;
    } catch (error) {
        console.error("Error updating project:", error);
        throw error;
    }
}

export async function deleteProject(id: string): Promise<void> {
    try {
        await axios.delete(`${BASE_URL}/projects/${id}`);
    } catch (error) {
        console.error("Error deleting project:", error);
        throw error;
    }
}