import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Order "mo:core/Order";

import Migration "migration";
(with migration = Migration.run)
actor {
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

  var partiesData = {
    parties = Map.empty<PartyId, Party>();
    nextPartyId = 1;
  };

  var visitsData = {
    visits = Map.empty<VisitId, Visit>();
    nextVisitId = 1;
  };

  var indexes = {
    partiesByCreatedAt = Map.empty<CreatedAtTimestamp, PartyId>();
    partiesByEmail = Map.empty<Email, PartyId>();
    partiesByName = Map.empty<Name, PartyId>();
    visitsByParty = Map.empty<PartyId, [VisitId]>();
    visitsByDate = Map.empty<Time.Time, [VisitId]>();
  };

  var cachedKPIs : ?CachedKPI = null;

  func updatePartyIndexes(party : Party) {
    indexes.partiesByCreatedAt.add(party.createdAt, party.id);
    indexes.partiesByEmail.add(party.email, party.id);
    indexes.partiesByName.add(party.name, party.id);
  };

  func updateVisitIndexes(visit : Visit) {
    switch (indexes.visitsByParty.get(visit.partyId)) {
      case (null) {
        indexes.visitsByParty.add(visit.partyId, [visit.id]);
      };
      case (?existingVisits) {
        let updatedList = existingVisits.concat([visit.id]);
        indexes.visitsByParty.add(visit.partyId, updatedList);
      };
    };

    switch (indexes.visitsByDate.get(visit.visitDate)) {
      case (null) {
        indexes.visitsByDate.add(visit.visitDate, [visit.id]);
      };
      case (?existingVisits) {
        let updatedList = existingVisits.concat([visit.id]);
        indexes.visitsByDate.add(visit.visitDate, updatedList);
      };
    };
  };

  public shared ({ caller }) func createParty(
    name : Text,
    contactPerson : Text,
    email : Text,
    phone : Text,
    address : Text,
    dueAmount : Float,
    status : PartyStatus,
    pan : ?Text,
  ) : async PartyId {
    let newPartyId = partiesData.nextPartyId;
    let party : Party = {
      id = newPartyId;
      name;
      contactPerson;
      email;
      phone;
      address;
      dueAmount;
      status;
      isDeleted = false;
      createdAt = Time.now();
      nextVisitDate = null;
      pan;
    };
    partiesData.parties.add(newPartyId, party);
    updatePartyIndexes(party);
    partiesData := {
      parties = partiesData.parties;
      nextPartyId = newPartyId + 1;
    };
    newPartyId;
  };

  public shared ({ caller }) func updateParty(
    id : PartyId,
    name : Text,
    contactPerson : Text,
    email : Email,
    phone : Text,
    address : Text,
    dueAmount : Float,
    status : PartyStatus,
    pan : ?Text,
  ) : async PartyId {
    let party = switch (partiesData.parties.get(id)) {
      case (null) { Runtime.trap("Party not found") };
      case (?party) { party };
    };

    let updatedParty : Party = {
      id;
      name;
      contactPerson;
      email;
      phone;
      address;
      dueAmount;
      status;
      isDeleted = party.isDeleted;
      createdAt = party.createdAt;
      nextVisitDate = party.nextVisitDate;
      pan;
    };

    partiesData.parties.add(id, updatedParty);
    updatePartyIndexes(updatedParty);

    id;
  };

  public shared ({ caller }) func createPartiesFromExcel(partyData : [Party]) : async () {
    for (party in partyData.values()) {
      let partyToStore : Party = {
        id = party.id;
        name = party.name;
        contactPerson = party.contactPerson;
        email = party.email;
        phone = party.phone;
        address = party.address;
        dueAmount = party.dueAmount;
        status = party.status;
        isDeleted = party.isDeleted;
        createdAt = party.createdAt;
        nextVisitDate = party.nextVisitDate;
        pan = party.pan;
      };
      partiesData.parties.add(party.id, partyToStore);
      updatePartyIndexes(partyToStore);
    };
  };

  public query ({ caller }) func getParty(partyId : PartyId) : async Party {
    switch (partiesData.parties.get(partyId)) {
      case (null) { Runtime.trap("Party not found") };
      case (?party) { party };
    };
  };

  public query ({ caller }) func getAllParties() : async [Party] {
    partiesData.parties.values().toArray().filter(
      func(p) { not p.isDeleted }
    );
  };

  public shared ({ caller }) func createVisit(
    partyId : PartyId,
    visitDate : Time.Time,
    paymentAmount : Float,
    visitType : Text,
    location : ?Location,
    locationTimestamp : ?Time.Time,
    notes : Text,
    nextVisitDate : ?Time.Time,
  ) : async VisitId {
    if (not partiesData.parties.containsKey(partyId)) {
      Runtime.trap("Party not found");
    };

    let newVisitId = visitsData.nextVisitId;
    let visit : Visit = {
      id = newVisitId;
      partyId;
      visitDate;
      paymentAmount;
      visitType;
      location;
      locationTimestamp;
      notes;
      nextVisitDate;
    };
    visitsData.visits.add(newVisitId, visit);
    updateVisitIndexes(visit);
    visitsData := {
      visits = visitsData.visits;
      nextVisitId = newVisitId + 1;
    };

    switch (partiesData.parties.get(partyId)) {
      case (null) {};
      case (?existingParty) {
        let updatedParty : Party = {
          id = partyId;
          name = existingParty.name;
          contactPerson = existingParty.contactPerson;
          email = existingParty.email;
          phone = existingParty.phone;
          address = existingParty.address;
          dueAmount = existingParty.dueAmount;
          status = existingParty.status;
          isDeleted = existingParty.isDeleted;
          createdAt = existingParty.createdAt;
          nextVisitDate;
          pan = existingParty.pan;
        };
        partiesData.parties.add(partyId, updatedParty);
        updatePartyIndexes(updatedParty);
      };
    };

    newVisitId;
  };

  public query ({ caller }) func getUpcomingVisits() : async [(Party, Bool)] {
    let partiesWithUpcoming = partiesData.parties.values().toArray().filter(
      func(p) { p.nextVisitDate != null }
    );

    partiesWithUpcoming.map(
      func(p) {
        let isOverdue = switch (p.nextVisitDate) {
          case (?date) { Time.now() > date };
          case (null) { false };
        };
        (p, isOverdue);
      }
    );
  };

  public query ({ caller }) func getDashboardKPIs() : async {
    activeParties : Nat;
    totalDueAmount : Float;
    recentlyAddedParties : Nat;
    todaysTotalVisits : Nat;
  } {
    let now = Time.now();
    switch (cachedKPIs) {
      case (?cached) {
        if (now - cached.cacheTime < 60_000_000_000) {
          return cached.kpis;
        };
      };
      case (null) {};
    };

    let activeParties = partiesData.parties.values().toArray().filter(func(p) { not p.isDeleted });
    let totalDueAmount = activeParties.foldLeft(0.0, func(acc, p) { acc + p.dueAmount });

    let oneWeekAgo = now - (7 * 24 * 60 * 60 * 1_000_000_000);

    let recentlyAddedParties = activeParties.filter(
      func(p) { p.createdAt >= oneWeekAgo }
    ).size();

    let startOfDay = now - (now % (24 * 60 * 60 * 1_000_000_000));
    let endOfDay = startOfDay + (24 * 60 * 60 * 1_000_000_000);
    let todaysTotalVisits = visitsData.visits.values().toArray().filter(
      func(v) { v.visitDate >= startOfDay and v.visitDate < endOfDay }
    ).size();

    let kpis = {
      activeParties = activeParties.size();
      totalDueAmount;
      recentlyAddedParties;
      todaysTotalVisits;
    };

    cachedKPIs := ?{
      cacheTime = now;
      kpis;
    };

    kpis;
  };

  public query ({ caller }) func getVisitsByDate(start : Time.Time, end : Time.Time) : async [Visit] {
    let allVisits = visitsData.visits.values().toArray();

    let filteredVisits = allVisits.filter(
      func(v) { v.visitDate >= start and v.visitDate <= end }
    );

    filteredVisits;
  };

  public query ({ caller }) func getTodaysVisits() : async [Visit] {
    let now = Time.now();
    let startOfDay = now - (now % (24 * 60 * 60 * 1_000_000_000));
    let endOfDay = startOfDay + (24 * 60 * 60 * 1_000_000_000);

    let todayVisits = visitsData.visits.values().toArray().filter(
      func(v) { v.visitDate >= startOfDay and v.visitDate < endOfDay }
    );

    todayVisits;
  };

  public query ({ caller }) func getPartyLocations() : async [(PartyId, Location)] {
    let allVisits = visitsData.visits.values().toArray();
    let filteredVisits = allVisits.filter(
      func(v) { v.location != null }
    );

    let partyLocations = filteredVisits.map(
      func(v) {
        (v.partyId, switch (v.location) { case (?loc) { loc }; case (null) { { latitude = 0.0; longitude = 0.0 } } });
      }
    );

    partyLocations;
  };

  public shared ({ caller }) func findAndDeleteDuplicateParties() : async () {
    let allParties = partiesData.parties.values().toArray();
    let sortedParties = sortPartiesByCreatedAt(allParties);

    let uniqueNames = Map.empty<Text, PartyId>();
    let distinctParties = Map.empty<PartyId, Party>();

    for (party in sortedParties.values()) {
      if (not uniqueNames.containsKey(party.name)) {
        uniqueNames.add(party.name, party.id);
        distinctParties.add(party.id, party);
      } else {
        await softDeleteParty(party.id);
      };
    };

    partiesData := {
      parties = distinctParties;
      nextPartyId = partiesData.nextPartyId;
    };
  };

  func sortPartiesByCreatedAt(parties : [Party]) : [Party] {
    parties.sort(
      func(p1, p2) {
        if (p1.createdAt < p2.createdAt) {
          return #less;
        };
        if (p1.createdAt > p2.createdAt) {
          return #greater;
        };
        #equal;
      }
    );
  };

  public shared ({ caller }) func softDeleteParty(partyId : PartyId) : async () {
    switch (partiesData.parties.get(partyId)) {
      case (null) {
        Runtime.trap("Party not found");
      };
      case (?existingParty) {
        if (existingParty.dueAmount > 0) {
          Runtime.trap("Cannot delete party with outstanding dues");
        };
        let updatedParty : Party = {
          id = partyId;
          name = existingParty.name;
          contactPerson = existingParty.contactPerson;
          email = existingParty.email;
          phone = existingParty.phone;
          address = existingParty.address;
          dueAmount = existingParty.dueAmount;
          status = existingParty.status;
          isDeleted = true;
          createdAt = existingParty.createdAt;
          nextVisitDate = existingParty.nextVisitDate;
          pan = existingParty.pan;
        };
        partiesData.parties.add(partyId, updatedParty);
      };
    };
  };

  func hasDuplicatePartyName(nameToCheck : Text) : Bool {
    switch (partiesData.parties.values().find(func(party) { Text.equal(party.name.toLower(), nameToCheck.toLower()) })) {
      case (null) { false };
      case (?_) { true };
    };
  };

  public shared ({ caller }) func pruneZeroDueParties() : async () {
    let allParties = partiesData.parties.values().toArray();
    let activeParties = allParties.filter(func(p) { not p.isDeleted });

    switch (activeParties.find(func(p) { p.dueAmount == 0.0 })) {
      case (null) {};
      case (?_) {
        for (party in activeParties.values()) {
          if (party.dueAmount == 0.0) {
            await softDeleteParty(party.id);
          };
        };
      };
    };
  };

  public query ({ caller }) func getTotalActiveParties() : async Nat {
    partiesData.parties.values().toArray().filter(
      func(p) { not p.isDeleted }
    ).size();
  };

  public query ({ caller }) func getAllDataForCsvExport() : async {
    parties : [Party];
    visits : [Visit];
  } {
    let allParties = partiesData.parties.values().toArray();
    let allVisits = visitsData.visits.values().toArray();

    {
      parties = allParties;
      visits = allVisits;
    };
  };

  public query ({ caller }) func getVisitsByPartyAndDateRange(partyId : PartyId, start : Time.Time, end : Time.Time) : async [Visit] {
    visitsData.visits.values().toArray().filter(
      func(v) {
        v.partyId == partyId and v.visitDate >= start and v.visitDate <= end
      }
    );
  };
};
