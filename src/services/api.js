import axios from "axios";

const api = axios.create({
  baseURL: "https://api.oluwasetemi.dev",
});

export const getTodos = async (
  page = 1,
  limit = 10,
  search = "",
  status = "all"
) => {
  const params = { page, limit };

  if (search) {
    params.search = search;
  }

  if (status !== "all") {
    params.completed = status === "completed";
  }

  const response = await api.get("/tasks", { params });

  return response.data;
};


export const getTodoById = async (id) => {
  const response = await api.get(`/tasks/${id}`);
  return response.data;
};

export const createTodo = async ({ name }) => {
  const response = await api.post("/tasks", {
    name,
    status: "TODO",
  });
  return response.data;
};

export const updateTodo = async (id, updates) => {
  const payload = {};

  if (typeof updates.name === "string") {
    payload.name = updates.name;
  }

  if (typeof updates.completed === "boolean") {
    payload.status = updates.completed ? "DONE" : "TODO";
  }

  const response = await api.patch(`/tasks/${id}`, payload);
  return response.data;
};


export const deleteTodo = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};


