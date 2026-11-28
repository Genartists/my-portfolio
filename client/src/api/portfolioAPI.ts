import axios from "axios";

const BASE_URL = import.meta.env.DEV ? "http://localhost:5001/api/public" : "";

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
    }catch (error) {
        console.error("Error fetching projects:", error);
        throw error;
    }
}

export async function getProjectById(id: string): Promise<Project> {
    try {
        const res = await axios.get(`${BASE_URL}/projects/${id}`);
        return res.data;
    } catch (error) {
        console.error(`Error fetching project with ID ${id}:`, error);
        throw error;
    }
}