import Map "mo:core/Map";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  module HabitDayEntry {
    public func compare(entry1 : HabitDayEntry, entry2 : HabitDayEntry) : Order.Order {
      Text.compare(entry1.date, entry2.date);
    };
  };

  module Streaks {
    public func compare(streak1 : Streaks, streak2 : Streaks) : Order.Order {
      #equal;
    };
  };

  module WeeklyStats {
    public func compare(stats1 : WeeklyStats, stats2 : WeeklyStats) : Order.Order {
      #equal;
    };
  };

  public type HabitDayEntry = {
    date : Text;
    exercise : Bool;
    studyHours : Int;
    waterGlasses : Int;
    noPhoneBeforeSleep : Bool;
    meditation : Bool;
    dailyGoal : Text;
    reflection : Text;
  };

  public type Streaks = {
    exerciseStreak : Nat;
    studyStreak : Nat;
    waterStreak : Nat;
    noPhoneStreak : Nat;
    meditationStreak : Nat;
  };

  public type WeeklyStats = {
    exercisePercent : Float;
    studyPercent : Float;
    waterPercent : Float;
    noPhonePercent : Float;
    meditationPercent : Float;
  };

  public type UserProfile = {
    name : Text;
  };

  // Persistent storage: principal -> date -> entry
  let habitEntries = Map.empty<Principal, Map.Map<Text, HabitDayEntry>>();
  
  // User profiles storage
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Initialize authorization system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profile management functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Save or update today's entry
  public shared ({ caller }) func saveOrUpdateEntry(date : Text, entry : HabitDayEntry) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save habit entries");
    };
    
    switch (habitEntries.get(caller)) {
      case (null) {
        let newMap = Map.empty<Text, HabitDayEntry>();
        newMap.add(date, entry);
        habitEntries.add(caller, newMap);
      };
      case (?userMap) {
        userMap.add(date, entry);
      };
    };
  };

  // Load a specific day's entry
  public query ({ caller }) func getEntry(date : Text) : async ?HabitDayEntry {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access habit entries");
    };
    
    switch (habitEntries.get(caller)) {
      case (null) { null };
      case (?userMap) {
        userMap.get(date);
      };
    };
  };

  // Get entries for a date range
  public query ({ caller }) func getEntriesInRange(startDate : Text, endDate : Text) : async [HabitDayEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access habit entries");
    };
    
    switch (habitEntries.get(caller)) {
      case (null) { [] };
      case (?userMap) {
        userMap.values().toArray().sort();
      };
    };
  };

  // Calculate streaks for each habit
  public query ({ caller }) func calculateStreaks() : async Streaks {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can calculate streaks");
    };
    
    let entries = switch (habitEntries.get(caller)) {
      case (null) { [] };
      case (?userMap) {
        userMap.values().toArray().sort();
      };
    };

    // Reverse entries array in-place
    let reversedEntries = entries.reverse();

    var exerciseStreak = 0;
    var studyStreak = 0;
    var waterStreak = 0;
    var noPhoneStreak = 0;
    var meditationStreak = 0;

    for (entry in reversedEntries.values()) {
      if (entry.exercise) {
        exerciseStreak += 1;
      } else { exerciseStreak := 0 };

      if (entry.studyHours > 0) {
        studyStreak += 1;
      } else { studyStreak := 0 };

      if (entry.waterGlasses >= 8) {
        waterStreak += 1;
      } else { waterStreak := 0 };

      if (entry.noPhoneBeforeSleep) {
        noPhoneStreak += 1;
      } else { noPhoneStreak := 0 };

      if (entry.meditation) {
        meditationStreak += 1;
      } else { meditationStreak := 0 };
    };

    {
      exerciseStreak;
      studyStreak;
      waterStreak;
      noPhoneStreak;
      meditationStreak;
    };
  };
};
