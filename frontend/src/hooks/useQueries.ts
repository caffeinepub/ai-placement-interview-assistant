import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, SessionMetadata, QuestionAnswerEntry, PerformanceReport } from '../backend';

// ── User Profile ──────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ── Session Management ────────────────────────────────────────────────────

export function useCreateSession() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (metadata: SessionMetadata) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createSession(metadata);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessionHistory'] });
      queryClient.invalidateQueries({ queryKey: ['sessionSummaries'] });
    },
  });
}

export function useAppendQnaEntry() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (entry: QuestionAnswerEntry) => {
      if (!actor) throw new Error('Actor not available');
      return actor.appendQnaEntry(entry);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessionHistory'] });
    },
  });
}

export function useSaveFinalReport() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (report: PerformanceReport) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveFinalReport(report);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessionHistory'] });
      queryClient.invalidateQueries({ queryKey: ['sessionSummaries'] });
      queryClient.invalidateQueries({ queryKey: ['allReports'] });
    },
  });
}

export function useGetSessionHistory() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['sessionHistory'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSessionHistory();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetSessionSummaries() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['sessionSummaries'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSessionSummaries();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetAllReports() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['allReports'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllReports();
    },
    enabled: !!actor && !actorFetching,
  });
}
