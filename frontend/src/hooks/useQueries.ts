import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Party, PartyId, PartyStatus, Time, Visit } from '../backend';

export function useGetAllParties() {
  const { actor, isFetching } = useActor();

  return useQuery<Party[]>({
    queryKey: ['parties'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllParties();
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useGetParty(partyId: PartyId) {
  const { actor, isFetching } = useActor();

  return useQuery<Party>({
    queryKey: ['party', partyId.toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.getParty(BigInt(partyId));
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCreateParty() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      name: string;
      contactPerson: string;
      email: string;
      phone: string;
      address: string;
      dueAmount: number;
      status: PartyStatus;
      pan?: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createParty(
        data.name,
        data.contactPerson,
        data.email,
        data.phone,
        data.address,
        data.dueAmount,
        data.status,
        data.pan || null
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parties'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
    },
  });
}

export function useUpdateParty() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      id: PartyId;
      name: string;
      contactPerson: string;
      email: string;
      phone: string;
      address: string;
      dueAmount: number;
      status: PartyStatus;
      pan?: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      // Explicitly cast to BigInt to ensure correct type is sent to backend
      const partyId = BigInt(data.id);
      return actor.updateParty(
        partyId,
        data.name,
        data.contactPerson,
        data.email,
        data.phone,
        data.address,
        data.dueAmount,
        data.status,
        data.pan || null
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['parties'] });
      queryClient.invalidateQueries({ queryKey: ['party', BigInt(variables.id).toString()] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
    },
  });
}

export function useSoftDeleteParty() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (partyId: PartyId) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.softDeleteParty(BigInt(partyId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parties'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
    },
  });
}

export function useCreateVisit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      partyId: PartyId;
      visitDate: Time;
      paymentAmount: number;
      visitType: string;
      location: { latitude: number; longitude: number } | null;
      locationTimestamp: Time | null;
      notes: string;
      nextVisitDate: Time | null;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createVisit(
        BigInt(data.partyId),
        data.visitDate,
        data.paymentAmount,
        data.visitType,
        data.location,
        data.locationTimestamp,
        data.notes,
        data.nextVisitDate
      );
    },
    onSuccess: (_, variables) => {
      const partyIdStr = BigInt(variables.partyId).toString();
      queryClient.invalidateQueries({ queryKey: ['party', partyIdStr] });
      queryClient.invalidateQueries({ queryKey: ['party-visits', partyIdStr] });
      queryClient.invalidateQueries({ queryKey: ['upcoming-visits'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      queryClient.invalidateQueries({ queryKey: ['visits'] });
      queryClient.invalidateQueries({ queryKey: ['todays-visits'] });
    },
  });
}

export function useGetDashboardKPIs() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['dashboard-kpis'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDashboardKPIs();
    },
    enabled: !!actor && !isFetching,
    staleTime: 60 * 1000, // 1 minute for KPIs
  });
}

export function useGetUpcomingVisits() {
  const { actor, isFetching } = useActor();

  return useQuery<[Party, boolean][]>({
    queryKey: ['upcoming-visits'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUpcomingVisits();
    },
    enabled: !!actor && !isFetching,
    staleTime: 60 * 1000, // 1 minute
  });
}

export function useGetVisitsByDateRange(start?: Time, end?: Time) {
  const { actor, isFetching } = useActor();

  return useQuery<Visit[]>({
    queryKey: ['visits', 'dateRange', start?.toString(), end?.toString()],
    queryFn: async () => {
      if (!actor || !start || !end) return [];
      return actor.getVisitsByDateRange(start, end);
    },
    enabled: !!actor && !isFetching && !!start && !!end,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

/**
 * Fetches all visits for a specific party using the backend's dedicated
 * getVisitsByPartyAndDateRange method with a wide historical date range.
 */
export function useGetVisitsByParty(partyId: PartyId) {
  const { actor, isFetching } = useActor();
  const partyIdStr = BigInt(partyId).toString();

  return useQuery<Visit[]>({
    queryKey: ['party-visits', partyIdStr],
    queryFn: async () => {
      if (!actor) return [];
      // Use epoch (0) as start and far future as end to capture all visits
      const start = BigInt(0);
      const end = BigInt(Date.now()) * BigInt(1_000_000);
      return actor.getVisitsByPartyAndDateRange(BigInt(partyId), start, end);
    },
    enabled: !!actor && !isFetching && !!partyId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useTodaysVisits() {
  const { actor, isFetching } = useActor();

  return useQuery<Visit[]>({
    queryKey: ['todays-visits'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTodaysVisits();
    },
    enabled: !!actor && !isFetching,
    staleTime: 60 * 1000, // 1 minute
  });
}

export function useCleanDuplicateParties() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.findAndDeleteDuplicateParties();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parties'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
    },
  });
}

export function useExportData() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.getAllDataForCsvExport();
    },
  });
}
