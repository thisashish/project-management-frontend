import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { RootState } from '..';

interface Project {
  _id: string;
  title: string;
  description: string;
  status: 'active' | 'completed';
  createdAt: string;
}

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  loading: boolean;
  error: string | null;
  totalPages: number;
  currentPage: number;
}

const initialState: ProjectState = {
  projects: [],
  currentProject: null,
  loading: false,
  error: null,
  totalPages: 1,
  currentPage: 1
};

export const fetchProjects = createAsyncThunk(
  'projects/fetchProjects',
  async ({ page, search }: { page: number; search: string }, { getState }) => {
    const state = getState() as RootState;
    const response = await axios.get(`http://localhost:5000/api/projects?page=${page}&search=${search}`, {
      headers: { Authorization: `Bearer ${state.auth.token}` }
    });
    return response.data;
  }
);

export const fetchProjectById = createAsyncThunk(
  'projects/fetchProjectById',
  async (id: string, { getState }) => {
    const state = getState() as RootState;
    const response = await axios.get(`http://localhost:5000/api/projects/${id}`, {
      headers: { Authorization: `Bearer ${state.auth.token}` }
    });
    return response.data;
  }
);

export const createProject = createAsyncThunk(
  'projects/createProject',
  async (projectData: Partial<Project>, { getState }) => {
    const state = getState() as RootState;
    const response = await axios.post('http://localhost:5000/api/projects', projectData, {
      headers: { Authorization: `Bearer ${state.auth.token}` }
    });
    return response.data;
  }
);

export const updateProject = createAsyncThunk(
  'projects/updateProject',
  async ({ id, ...projectData }: Partial<Project> & { id: string }, { getState }) => {
    const state = getState() as RootState;
    const response = await axios.put(`http://localhost:5000/api/projects/${id}`, projectData, {
      headers: { Authorization: `Bearer ${state.auth.token}` }
    });
    return response.data;
  }
);

export const deleteProject = createAsyncThunk(
  'projects/deleteProject',
  async (id: string, { getState }) => {
    const state = getState() as RootState;
    await axios.delete(`http://localhost:5000/api/projects/${id}`, {
      headers: { Authorization: `Bearer ${state.auth.token}` }
    });
    return id;
  }
);

const projectSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.projects = action.payload.projects;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.currentPage;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch projects';
      })
      .addCase(fetchProjectById.fulfilled, (state, action) => {
        state.currentProject = action.payload;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.projects.unshift(action.payload);
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        const index = state.projects.findIndex(p => p._id === action.payload._id);
        if (index !== -1) {
          state.projects[index] = action.payload;
        }
        if (state.currentProject?._id === action.payload._id) {
          state.currentProject = action.payload;
        }
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.projects = state.projects.filter(p => p._id !== action.payload);
        if (state.currentProject?._id === action.payload) {
          state.currentProject = null;
        }
      });
  }
});

export default projectSlice.reducer;