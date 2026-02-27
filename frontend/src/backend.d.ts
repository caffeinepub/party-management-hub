import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Location {
    latitude: number;
    longitude: number;
}
export type VisitId = bigint;
export type Time = bigint;
export interface Party {
    id: PartyId;
    pan?: string;
    status: PartyStatus;
    isDeleted: boolean;
    name: string;
    createdAt: Time;
    contactPerson: string;
    nextVisitDate?: Time;
    email: Email;
    address: string;
    phone: string;
    dueAmount: number;
}
export type PartyId = bigint;
export interface Visit {
    id: VisitId;
    visitDate: Time;
    locationTimestamp?: Time;
    visitType: string;
    nextVisitDate?: Time;
    notes: string;
    paymentAmount: number;
    location?: Location;
    partyId: PartyId;
}
export type Email = string;
export enum PartyStatus {
    Inactive = "Inactive",
    Active = "Active"
}
export interface backendInterface {
    createPartiesFromExcel(partyData: Array<Party>): Promise<void>;
    createParty(name: string, contactPerson: string, email: string, phone: string, address: string, dueAmount: number, status: PartyStatus, pan: string | null): Promise<PartyId>;
    createVisit(partyId: PartyId, visitDate: Time, paymentAmount: number, visitType: string, location: Location | null, locationTimestamp: Time | null, notes: string, nextVisitDate: Time | null): Promise<VisitId>;
    findAndDeleteDuplicateParties(): Promise<void>;
    getAllDataForCsvExport(): Promise<{
        parties: Array<Party>;
        visits: Array<Visit>;
    }>;
    getAllParties(): Promise<Array<Party>>;
    getDashboardKPIs(): Promise<{
        activeParties: bigint;
        todaysTotalVisits: bigint;
        totalDueAmount: number;
        recentlyAddedParties: bigint;
    }>;
    getParty(partyId: PartyId): Promise<Party>;
    getPartyLocations(): Promise<Array<[PartyId, Location]>>;
    getTodaysVisits(): Promise<Array<Visit>>;
    getTotalActiveParties(): Promise<bigint>;
    getUpcomingVisits(): Promise<Array<[Party, boolean]>>;
    getVisitsByDateRange(startInclusive: Time, endInclusive: Time): Promise<Array<Visit>>;
    getVisitsByPartyAndDateRange(partyId: PartyId, start: Time, end: Time): Promise<Array<Visit>>;
    pruneZeroDueParties(): Promise<void>;
    softDeleteParty(partyId: PartyId): Promise<void>;
    updateParty(id: PartyId, name: string, contactPerson: string, email: Email, phone: string, address: string, dueAmount: number, status: PartyStatus, pan: string | null): Promise<PartyId>;
}
