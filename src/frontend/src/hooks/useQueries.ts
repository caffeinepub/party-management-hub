import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Party, PartyId, PartyStatus, Visit, VisitId, Location } from '../backend';

export function useGetDashboardKPIs() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['dashboardKPIs'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDashboardKPIs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllParties() {
  const { actor, isFetching } = useActor();

  return useQuery<Party[]>({
    queryKey: ['parties'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllParties();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetParty(partyId: PartyId) {
  const { actor, isFetching } = useActor();

  return useQuery<Party>({
    queryKey: ['party', partyId.toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.getParty(partyId);
    },
    enabled: !!actor && !isFetching && !!partyId,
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
      queryClient.invalidateQueries({ queryKey: ['dashboardKPIs'] });
    },
  });
}

export function useUpdateParty() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      partyId: PartyId;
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
      return actor.updateParty(
        data.partyId,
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
      queryClient.invalidateQueries({ queryKey: ['party', variables.partyId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['dashboardKPIs'] });
    },
  });
}

export function useSoftDeleteParty() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (partyId: PartyId) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.softDeleteParty(partyId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parties'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardKPIs'] });
    },
  });
}

export function useGetVisitsByParty(partyId: PartyId) {
  const { actor, isFetching } = useActor();

  return useQuery<Visit[]>({
    queryKey: ['visits', partyId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getVisitsByParty(partyId);
    },
    enabled: !!actor && !isFetching && !!partyId,
  });
}

export function useCreateVisit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      partyId: PartyId;
      visitDate: bigint;
      paymentAmount: number;
      visitType: string;
      location: Location | null;
      locationTimestamp: bigint | null;
      notes: string;
      nextVisitDate: bigint | null;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createVisit(
        data.partyId,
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
      queryClient.invalidateQueries({ queryKey: ['visits', variables.partyId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['party', variables.partyId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['parties'] });
      queryClient.invalidateQueries({ queryKey: ['upcomingVisits'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardKPIs'] });
    },
  });
}

export function useGetUpcomingVisits() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[Party, boolean]>>({
    queryKey: ['upcomingVisits'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUpcomingVisits();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCheckEmailUniqueness() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (email: string) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.checkEmailUniqueness(email);
    },
  });
}
