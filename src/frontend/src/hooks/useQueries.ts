import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ExternalBlob } from "../backend";
import type { UserProfile, Value, View } from "../backend.d";
import { Variant_post_essay } from "../backend.d";
import { useActor } from "./useActor";
export type { View, Value, UserProfile };

export { Variant_post_essay };

// ─── User Profile ────────────────────────────────────────────

export function useCallerProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["callerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      displayName,
      bio,
    }: {
      displayName: string;
      bio: string;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createOrUpdateProfile(displayName, bio);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

export function useToggleQuietMode() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not authenticated");
      return actor.toggleQuietMode();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

export function useSaveFullProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not authenticated");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return actor.saveCallerUserProfile(profile as any);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

// ─── Circles ─────────────────────────────────────────────────

export function usePublicCircles() {
  const { actor, isFetching } = useActor();
  return useQuery<View[]>({
    queryKey: ["publicCircles"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listPublicCircles();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCircle(circleId: number | null) {
  const { actor, isFetching } = useActor();
  return useQuery<View | null>({
    queryKey: ["circle", circleId],
    queryFn: async () => {
      if (!actor || circleId === null) return null;
      return actor.getCircle(circleId);
    },
    enabled: !!actor && !isFetching && circleId !== null,
  });
}

export function useCreateCircle() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      description,
      isPrivate,
    }: {
      name: string;
      description: string;
      isPrivate: boolean;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createCircle(name, description, isPrivate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["publicCircles"] });
    },
  });
}

export function useJoinCircle() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (circleId: number) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.joinCircle(circleId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["publicCircles"] });
      queryClient.invalidateQueries({ queryKey: ["userFeed"] });
    },
  });
}

export function useLeaveCircle() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (circleId: number) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.leaveCircle(circleId);
    },
    onSuccess: (_data, circleId) => {
      queryClient.invalidateQueries({ queryKey: ["publicCircles"] });
      queryClient.invalidateQueries({ queryKey: ["circle", circleId] });
      queryClient.invalidateQueries({ queryKey: ["userFeed"] });
    },
  });
}

// ─── Posts ────────────────────────────────────────────────────

export function useUserFeed() {
  const { actor, isFetching } = useActor();
  return useQuery<Value[]>({
    queryKey: ["userFeed"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserFeed();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCirclePosts(circleId: number | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Value[]>({
    queryKey: ["circlePosts", circleId],
    queryFn: async () => {
      if (!actor || circleId === null) return [];
      return actor.listPostsByCircle(circleId);
    },
    enabled: !!actor && !isFetching && circleId !== null,
  });
}

export function useCreatePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      circleId,
      contentType,
      title,
      body,
      imageUrl,
      readingTimeMinutes,
    }: {
      circleId: number;
      contentType: Variant_post_essay;
      title: string | null;
      body: string;
      imageUrl: ExternalBlob | null;
      readingTimeMinutes: number | null;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createPost(
        circleId,
        contentType,
        title,
        body,
        imageUrl,
        readingTimeMinutes,
      );
    },
    onSuccess: (_data, { circleId }) => {
      queryClient.invalidateQueries({ queryKey: ["userFeed"] });
      queryClient.invalidateQueries({ queryKey: ["circlePosts", circleId] });
    },
  });
}

export function useLikePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      postId,
      isLiked,
    }: {
      postId: number;
      isLiked: boolean;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      if (isLiked) {
        return actor.unlikePost(postId);
      }
      return actor.likePost(postId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userFeed"] });
      queryClient.invalidateQueries({ queryKey: ["circlePosts"] });
    },
  });
}
