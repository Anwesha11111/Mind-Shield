import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type Post } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function usePosts(accountId?: number) {
  const queryKey = accountId 
    ? [api.posts.list.path, { accountId }] 
    : [api.posts.list.path];

  return useQuery({
    queryKey,
    queryFn: async () => {
      const url = new URL(api.posts.list.path, window.location.origin);
      if (accountId) {
        url.searchParams.set("accountId", accountId.toString());
      }
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch posts");
      return api.posts.list.responses[200].parse(await res.json());
    },
  });
}

export function useScanPosts() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (accountId: number) => {
      const res = await fetch(api.posts.scan.path, {
        method: api.posts.scan.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountId }),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Scan failed");
      return api.posts.scan.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.posts.list.path] });
      toast({
        title: "Scan Complete",
        description: data.message,
      });
    },
    onError: () => {
      toast({
        title: "Scan Failed",
        description: "Could not complete the AI analysis.",
        variant: "destructive",
      });
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.posts.delete.path, { id });
      const res = await fetch(url, {
        method: api.posts.delete.method,
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to purge post");
      return api.posts.delete.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.posts.list.path] });
      toast({
        title: "Brainrot Purged",
        description: "The content has been removed from your feed.",
        variant: "default",
        className: "bg-destructive text-destructive-foreground border-none"
      });
    },
  });
}
