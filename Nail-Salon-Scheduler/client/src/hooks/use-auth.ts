import { create } from 'zustand';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, type LoginClientRequest, type LoginAdminRequest } from '@shared/routes';
import { type User } from '@shared/schema';

// We use a simple Zustand store or Context could work too. 
// For simplicity with React Query, we'll fetch 'me' and manage loading states.

export function useUser() {
  const { data: user, isLoading, error } = useQuery({
    queryKey: [api.auth.me.path],
    queryFn: async () => {
      const res = await fetch(api.auth.me.path);
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch user");
      return await res.json() as User | null;
    },
    retry: false,
  });

  return { user, isLoading, error };
}

export function useLoginClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: LoginClientRequest) => {
      const res = await fetch(api.auth.loginClient.path, {
        method: api.auth.loginClient.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to login');
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData([api.auth.me.path], data);
    },
  });
}

export function useLoginAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: LoginAdminRequest) => {
      const res = await fetch(api.auth.loginAdmin.path, {
        method: api.auth.loginAdmin.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to login');
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData([api.auth.me.path], data.user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await fetch(api.auth.logout.path, { method: api.auth.logout.method });
    },
    onSuccess: () => {
      queryClient.setQueryData([api.auth.me.path], null);
      window.location.href = "/";
    },
  });
}
