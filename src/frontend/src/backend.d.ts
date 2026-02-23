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
    email: string;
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
export enum PartyStatus {
    Inactive = "Inactive",
    Active = "Active"
}
export interface backendInterface {
    checkEmailUniqueness(email: string): Promise<boolean>;
    createPartiesFromExcel(partyData: Array<Party>): Promise<void>;
    createParty(name: string, contactPerson: string, email: string, phone: string, address: string, dueAmount: number, status: PartyStatus, pan: string | null): Promise<PartyId>;
    createVisit(partyId: PartyId, visitDate: Time, paymentAmount: number, visitType: string, location: Location | null, locationTimestamp: Time | null, notes: string, nextVisitDate: Time | null): Promise<VisitId>;
    downloadExcelTemplate(): Promise<Uint8Array>;
    getAllParties(): Promise<Array<Party>>;
    getDashboardKPIs(): Promise<{
        activeParties: bigint;
        totalDueAmount: number;
        recentlyAddedParties: bigint;
    }>;
    getParty(partyId: PartyId): Promise<Party>;
    getUpcomingVisits(): Promise<Array<[Party, boolean]>>;
    getVisitsByParty(partyId: PartyId): Promise<Array<Visit>>;
    softDeleteParty(partyId: PartyId): Promise<void>;
    updateParty(partyId: PartyId, name: string, contactPerson: string, email: string, phone: string, address: string, dueAmount: number, status: PartyStatus, pan: string | null): Promise<void>;
}
