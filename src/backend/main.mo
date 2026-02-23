import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Float "mo:core/Float";
import Int "mo:core/Int";

// Data upgrade enabled by specifying migration function

actor {
  type PartyId = Nat;
  type VisitId = Nat;

  type PartyStatus = {
    #Active;
    #Inactive;
  };

  type Location = {
    latitude : Float;
    longitude : Float;
  };

  module Location {
    public func compareByLatitude(l1 : Location, l2 : Location) : Order.Order {
      Float.compare(l1.latitude, l2.latitude);
    };
    public func compareByLongitude(l1 : Location, l2 : Location) : Order.Order {
      Float.compare(l1.longitude, l2.longitude);
    };
  };

  type Party = {
    id : PartyId;
    name : Text;
    contactPerson : Text;
    email : Text;
    phone : Text;
    address : Text;
    dueAmount : Float;
    status : PartyStatus;
    isDeleted : Bool;
    createdAt : Time.Time;
    nextVisitDate : ?Time.Time;
    pan : ?Text;
  };

  module Party {
    public func compareByCreatedAt(p1 : Party, p2 : Party) : Order.Order {
      Int.compare(p1.createdAt, p2.createdAt);
    };
    public func compareByEmail(p1 : Party, p2 : Party) : Order.Order {
      Text.compare(p1.email, p2.email);
    };
  };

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

  module Visit {
    public func compareByVisitDate(v1 : Visit, v2 : Visit) : Order.Order {
      Int.compare(v1.visitDate, v2.visitDate);
    };
  };

  var nextPartyId : PartyId = 1;
  var nextVisitId : VisitId = 1;

  let parties = Map.empty<PartyId, Party>();
  let visits = Map.empty<VisitId, Visit>();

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
    nextPartyId += 1;
    newPartyId;
  };

  public shared ({ caller }) func createPartiesFromExcel(partyData : [Party]) : async () {
    for (party in partyData.values()) {
      let validatedParty : Party = {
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
      parties.add(party.id, validatedParty);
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

  public shared ({ caller }) func updateParty(
    partyId : PartyId,
    name : Text,
    contactPerson : Text,
    email : Text,
    phone : Text,
    address : Text,
    dueAmount : Float,
    status : PartyStatus,
    pan : ?Text,
  ) : async () {
    switch (parties.get(partyId)) {
      case (null) {
        Runtime.trap("Party not found");
      };
      case (?existingParty) {
        let updatedParty : Party = {
          id = partyId;
          name;
          contactPerson;
          email;
          phone;
          address;
          dueAmount;
          status;
          isDeleted = existingParty.isDeleted;
          createdAt = existingParty.createdAt;
          nextVisitDate = existingParty.nextVisitDate;
          pan;
        };
        parties.add(partyId, updatedParty);
      };
    };
  };

  public query ({ caller }) func checkEmailUniqueness(email : Text) : async Bool {
    switch (parties.values().find(func(p) { p.email == email })) {
      case (null) { true };
      case (?_) { false };
    };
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
      };
    };

    newVisitId;
  };

  public query ({ caller }) func getVisitsByParty(partyId : PartyId) : async [Visit] {
    if (not parties.containsKey(partyId)) {
      Runtime.trap("Party not found");
    };

    visits.values().toArray().filter(
      func(v) { v.partyId == partyId }
    );
  };

  public query ({ caller }) func getUpcomingVisits() : async [(Party, Bool)] {
    parties.values().toArray().filter(
      func(p) { p.nextVisitDate != null }
    ).map(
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
  } {
    let activeParties = parties.values().toArray().filter(func(p) { not p.isDeleted });
    let totalDueAmount = activeParties.foldLeft(0.0, func(acc, p) { acc + p.dueAmount });

    let currentTime = Time.now();
    let oneWeekAgo = currentTime - (7 * 24 * 60 * 60 * 1_000_000_000);

    let recentlyAddedParties = activeParties.filter(
      func(p) { p.createdAt >= oneWeekAgo }
    ).size();

    {
      activeParties = activeParties.size();
      totalDueAmount;
      recentlyAddedParties;
    };
  };

  public query ({ caller }) func downloadExcelTemplate() : async [Nat8] {
    [];
  };
};
