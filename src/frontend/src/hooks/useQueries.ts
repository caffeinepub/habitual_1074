import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { HabitDayEntry, UserProfile } from "../backend.d";
import { useActor } from "./useActor";

export function useGetEntry(date: string) {
  const { actor, isFetching } = useActor();
  return useQuery<HabitDayEntry | null>({
    queryKey: ["entry", date],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getEntry(date);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetEntriesInRange(startDate: string, endDate: string) {
  const { actor, isFetching } = useActor();
  return useQuery<HabitDayEntry[]>({
    queryKey: ["entries", startDate, endDate],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEntriesInRange(startDate, endDate);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCalculateStreaks() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["streaks"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.calculateStreaks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      date,
      entry,
    }: { date: string; entry: HabitDayEntry }) => {
      if (!actor) throw new Error("No actor");
      return actor.saveOrUpdateEntry(date, entry);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["entry", variables.date] });
      queryClient.invalidateQueries({ queryKey: ["entries"] });
      queryClient.invalidateQueries({ queryKey: ["streaks"] });
    },
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("No actor");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
}
