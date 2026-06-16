import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";

export function useApps() {
  return useQuery({
    queryKey: ["apps"],
    queryFn: () => apiClient.get<{ modules: unknown[] }>("/apps")
  });
}

export function useKnowledgeItems() {
  return useQuery({
    queryKey: ["knowledge"],
    queryFn: () => apiClient.get<{ items: unknown[] }>("/knowledge")
  });
}

export function useCreateKnowledgeItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) => apiClient.post("/knowledge", body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["knowledge"] })
  });
}

export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: () => apiClient.get<{ projects: unknown[] }>("/projects")
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) => apiClient.post("/projects", body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] })
  });
}

export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) =>
      apiClient.post(`/projects/${projectId}/tasks`, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] })
  });
}

export function useContentDrafts() {
  return useQuery({
    queryKey: ["content"],
    queryFn: () => apiClient.get<{ drafts: unknown[] }>("/content")
  });
}

export function useCreateContentDraft() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) => apiClient.post("/content", body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["content"] })
  });
}

export function useRunAICommand() {
  return useMutation({
    mutationFn: (body: unknown) =>
      apiClient.post<{ result: unknown }>("/ai/command", body)
  });
}
