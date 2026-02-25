import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Time "mo:core/Time";

module {
  type PartyId = Nat;
  type VisitId = Nat;
  type CreatedAtTimestamp = Time.Time;
  type Email = Text;
  type Name = Text;

  type Visit = {
    id : VisitId;
    partyId : PartyId;
    visitDate : Time.Time;
    paymentAmount : Float;
    visitType : Text;
    location : ?Location;
    locationTimestamp : ?Time.Time;
    notes : Text;
    nextVisitDate : ?Time.Time;
  };

  type PartyStatus = {
    #Active;
    #Inactive;
  };

  type Location = {
    latitude : Float;
    longitude : Float;
  };

  type Party = {
    id : PartyId;
    name : Text;
    contactPerson : Text;
    email : Email;
    phone : Text;
    address : Text;
    dueAmount : Float;
    status : PartyStatus;
    isDeleted : Bool;
    createdAt : Time.Time;
    nextVisitDate : ?Time.Time;
    pan : ?Text;
  };

  type CachedKPI = {
    cacheTime : Time.Time;
    kpis : {
      activeParties : Nat;
      totalDueAmount : Float;
      recentlyAddedParties : Nat;
      todaysTotalVisits : Nat;
    };
  };

  type Indexes = {
    partiesByCreatedAt : Map.Map<CreatedAtTimestamp, PartyId>;
    partiesByEmail : Map.Map<Email, PartyId>;
    partiesByName : Map.Map<Name, PartyId>;
    visitsByParty : Map.Map<PartyId, [VisitId]>;
    visitsByDate : Map.Map<Time.Time, [VisitId]>;
  };

  type PartiesData = {
    parties : Map.Map<PartyId, Party>;
    nextPartyId : PartyId;
  };

  type VisitsData = {
    visits : Map.Map<VisitId, Visit>;
    nextVisitId : VisitId;
  };

  type OldActor = {
    partiesData : PartiesData;
    visitsData : VisitsData;
    indexes : Indexes;
    cachedKPIs : ?CachedKPI;
  };

  type NewActor = OldActor;

  public func run(old : OldActor) : NewActor {
    old;
  };
};
