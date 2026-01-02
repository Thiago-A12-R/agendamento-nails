import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertFeedback } from "@shared/schema";

export function useFeedbacks() {
  return useQuery({
    queryKey: [api.feedbacks.list.path],
    queryFn: async () => {
      const res = await fetch(api.feedbacks.list.path);
      if (!res.ok) throw new Error("Failed to fetch feedbacks");
      return api.feedbacks.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateFeedback() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertFeedback) => {
      const res = await fetch(api.feedbacks.create.path, {
        method: api.feedbacks.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to submit feedback");
      return api.feedbacks.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.feedbacks.list.path] }),
  });
}

export function useApproveFeedback() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.feedbacks.approve.path, { id });
      const res = await fetch(url, { method: api.feedbacks.approve.method });
      if (!res.ok) throw new Error("Failed to approve feedback");
      return api.feedbacks.approve.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.feedbacks.list.path] }),
  });
}

export function useDeleteFeedback() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.feedbacks.delete.path, { id });
      const res = await fetch(url, { method: api.feedbacks.delete.method });
      if (!res.ok) throw new Error("Failed to delete feedback");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.feedbacks.list.path] }),
  });
}
