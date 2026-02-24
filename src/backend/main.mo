import Array "mo:core/Array";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";

actor {
  type PartyId = Nat;
  type VisitId = Nat;
  type LocationKey = Nat;
  type Email = Text;
  type CreatedAtTimestamp = Time.Time;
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

  var nextPartyId : PartyId = 1;
  var nextVisitId : VisitId = 1;

  let parties = Map.empty<PartyId, Party>();
  let visits = Map.empty<VisitId, Visit>();

  let partiesByCreatedAt = Map.empty<CreatedAtTimestamp, PartyId>();
  let partiesByEmail = Map.empty<Email, PartyId>();
  let partiesByName = Map.empty<Name, PartyId>();

  let visitsByParty = Map.empty<PartyId, [VisitId]>();
  let visitsByDate = Map.empty<Time.Time, [VisitId]>();

  var cachedKPIs : ?CachedKPI = null;

  func updatePartyIndexes(party : Party) {
    partiesByCreatedAt.add(party.createdAt, party.id);
    partiesByEmail.add(party.email, party.id);
    partiesByName.add(party.name, party.id);
  };

  func updateVisitIndexes(visit : Visit) {
    switch (visitsByParty.get(visit.partyId)) {
      case (null) {
        visitsByParty.add(visit.partyId, [visit.id]);
      };
      case (?existingVisits) {
        let updatedList = existingVisits.concat([visit.id]);
        visitsByParty.add(visit.partyId, updatedList);
      };
    };

    switch (visitsByDate.get(visit.visitDate)) {
      case (null) {
        visitsByDate.add(visit.visitDate, [visit.id]);
      };
      case (?existingVisits) {
        let updatedList = existingVisits.concat([visit.id]);
        visitsByDate.add(visit.visitDate, updatedList);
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
    let newPartyId = nextPartyId;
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
    parties.add(newPartyId, party);
    updatePartyIndexes(party);
    nextPartyId += 1;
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
    let party = switch (parties.get(id)) {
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

    parties.add(id, updatedParty);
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
      parties.add(party.id, partyToStore);
      updatePartyIndexes(partyToStore);
    };
  };

  public query ({ caller }) func getParty(partyId : PartyId) : async Party {
    switch (parties.get(partyId)) {
      case (null) { Runtime.trap("Party not found") };
      case (?party) { party };
    };
  };

  public query ({ caller }) func getAllParties() : async [Party] {
    parties.values().toArray().filter(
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
    if (not parties.containsKey(partyId)) {
      Runtime.trap("Party not found");
    };

    let newVisitId = nextVisitId;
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
    visits.add(newVisitId, visit);
    updateVisitIndexes(visit);
    nextVisitId += 1;

    switch (parties.get(partyId)) {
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
        parties.add(partyId, updatedParty);
        updatePartyIndexes(updatedParty);
      };
    };

    newVisitId;
  };

  public query ({ caller }) func getUpcomingVisits() : async [(Party, Bool)] {
    let partiesWithUpcoming = parties.values().toArray().filter(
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

    let activeParties = parties.values().toArray().filter(func(p) { not p.isDeleted });
    let totalDueAmount = activeParties.foldLeft(0.0, func(acc, p) { acc + p.dueAmount });

    let oneWeekAgo = now - (7 * 24 * 60 * 60 * 1_000_000_000);

    let recentlyAddedParties = activeParties.filter(
      func(p) { p.createdAt >= oneWeekAgo }
    ).size();

    let startOfDay = now - (now % (24 * 60 * 60 * 1_000_000_000));
    let endOfDay = startOfDay + (24 * 60 * 60 * 1_000_000_000);
    let todaysTotalVisits = visits.values().toArray().filter(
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
    let allVisits = visits.values().toArray();

    let filteredVisits = allVisits.filter(
      func(v) { v.visitDate >= start and v.visitDate <= end }
    );

    filteredVisits;
  };

  public query ({ caller }) func getTodaysVisits() : async [Visit] {
    let now = Time.now();
    let startOfDay = now - (now % (24 * 60 * 60 * 1_000_000_000));
    let endOfDay = startOfDay + (24 * 60 * 60 * 1_000_000_000);

    let todayVisits = visits.values().toArray().filter(
      func(v) { v.visitDate >= startOfDay and v.visitDate < endOfDay }
    );

    todayVisits;
  };

  public query ({ caller }) func getPartyLocations() : async [(PartyId, Location)] {
    let allVisits = visits.values().toArray();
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
    let allParties = parties.values().toArray();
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

    parties.clear();
    for ((partyId, party) in distinctParties.entries()) {
      parties.add(partyId, party);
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
    switch (parties.get(partyId)) {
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
        parties.add(partyId, updatedParty);
      };
    };
  };

  func hasDuplicatePartyName(nameToCheck : Text) : Bool {
    switch (parties.values().find(func(party) { Text.equal(party.name.toLower(), nameToCheck.toLower()) })) {
      case (null) { false };
      case (?_) { true };
    };
  };

  public shared ({ caller }) func pruneZeroDueParties() : async () {
    let allParties = parties.values().toArray();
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
    parties.values().toArray().filter(
      func(p) { not p.isDeleted }
    ).size();
  };
};
