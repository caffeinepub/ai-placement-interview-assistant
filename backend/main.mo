import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // ── User Profile ──────────────────────────────────────────────────────────

  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get their profile");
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

  // ── Domain Types ──────────────────────────────────────────────────────────

  type SessionMetadata = {
    domain : Text;
    mode : Text;
    difficulty : Text;
    companyStyle : Text;
    timestamp : Int;
  };

  type QuestionAnswerEntry = {
    questionText : Text;
    candidateAnswer : Text;
    technicalScore : Nat;
    communicationScore : Nat;
  };

  type PerformanceReport = {
    interviewSummary : {
      domain : Text;
      mode : Text;
      difficultyReached : Text;
      companyStyle : Text;
    };
    technicalScoreBreakdown : {
      conceptualUnderstanding : Nat;
      problemSolving : Nat;
      depth : Nat;
      codingQuality : Nat;
    };
    communicationScoreTable : {
      clarity : Nat;
      confidence : Nat;
      structure : Nat;
      technicalVocabulary : Nat;
    };
    behavioralAnalysis : {
      focusLevel : Nat;
      cheatingSuspicionLevel : Nat;
      tabSwitchCount : Nat;
    };
    strengths : [Text];
    areasOfImprovement : [Text];
    recommendedTopics : [Text];
    improvementRoadmap : Text;
  };

  type InterviewSession = {
    metadata : SessionMetadata;
    qnaHistory : [QuestionAnswerEntry];
    finalReport : ?PerformanceReport;
  };

  // ── State ─────────────────────────────────────────────────────────────────

  let sessions = Map.empty<Principal, List.List<InterviewSession>>();
  let accessControlState = AccessControl.initState();

  include MixinAuthorization(accessControlState);

  // ── Update Functions ──────────────────────────────────────────────────────

  public shared ({ caller }) func createSession(metadata : SessionMetadata) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create sessions");
    };

    let newSession : InterviewSession = {
      metadata;
      qnaHistory = [];
      finalReport = null;
    };

    let existingSessions = switch (sessions.get(caller)) {
      case (null) { List.empty<InterviewSession>() };
      case (?sessionList) { sessionList };
    };

    existingSessions.add(newSession);
    sessions.add(caller, existingSessions);
  };

  public shared ({ caller }) func appendQnaEntry(qnaEntry : QuestionAnswerEntry) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can append Q&A entries");
    };

    let existingSessions = switch (sessions.get(caller)) {
      case (null) { List.empty<InterviewSession>() };
      case (?sessionList) { sessionList };
    };

    if (existingSessions.isEmpty()) {
      Runtime.trap("No active sessions found");
    };

    let updatedSessions = List.empty<InterviewSession>();
    var isFirstSession = true;

    existingSessions.values().forEach(
      func(session) {
        if (isFirstSession) {
          let updatedQnaHistory = List.fromArray<QuestionAnswerEntry>([qnaEntry]);
          let updatedSession : InterviewSession = {
            session with qnaHistory = updatedQnaHistory.toArray();
          };
          updatedSessions.add(updatedSession);
          isFirstSession := false;
        } else {
          updatedSessions.add(session);
        };
      }
    );

    sessions.add(caller, updatedSessions);
  };

  public shared ({ caller }) func saveFinalReport(report : PerformanceReport) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save final reports");
    };

    let existingSessions = switch (sessions.get(caller)) {
      case (null) { List.empty<InterviewSession>() };
      case (?sessionList) { sessionList };
    };

    if (existingSessions.isEmpty()) {
      Runtime.trap("No active sessions found");
    };

    let updatedSessions = List.empty<InterviewSession>();
    var isFirstSession = true;

    existingSessions.values().forEach(
      func(session) {
        if (isFirstSession) {
          let updatedSession : InterviewSession = {
            session with finalReport = ?report;
          };
          updatedSessions.add(updatedSession);
          isFirstSession := false;
        } else {
          updatedSessions.add(session);
        };
      }
    );

    sessions.add(caller, updatedSessions);
  };

  // ── Query Functions ───────────────────────────────────────────────────────

  public query ({ caller }) func getSessionHistory() : async [InterviewSession] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view session history");
    };

    switch (sessions.get(caller)) {
      case (null) { [] };
      case (?sessionList) { sessionList.toArray() };
    };
  };

  public query ({ caller }) func getAllReports() : async [PerformanceReport] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view reports");
    };

    switch (sessions.get(caller)) {
      case (null) { [] };
      case (?sessionList) {
        let reports = List.empty<PerformanceReport>();
        sessionList.values().forEach(
          func(session) {
            switch (session.finalReport) {
              case (null) {};
              case (?report) { reports.add(report) };
            };
          }
        );
        reports.toArray();
      };
    };
  };

  public query ({ caller }) func getSessionMetadata() : async [SessionMetadata] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view session metadata");
    };

    switch (sessions.get(caller)) {
      case (null) { [] };
      case (?sessionList) {
        let metadataList = List.empty<SessionMetadata>();
        sessionList.values().forEach(
          func(session) {
            metadataList.add(session.metadata);
          }
        );
        metadataList.toArray();
      };
    };
  };

  public query ({ caller }) func getSessionSummaries() : async [{
    domain : Text;
    mode : Text;
    date : Int;
    overallScoreSummary : Text;
    hasReport : Bool;
  }] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view session summaries");
    };

    switch (sessions.get(caller)) {
      case (null) { [] };
      case (?sessionList) {
        let summaries = List.empty<{
          domain : Text;
          mode : Text;
          date : Int;
          overallScoreSummary : Text;
          hasReport : Bool;
        }>();

        sessionList.values().forEach(
          func(session) {
            let summary = {
              domain = session.metadata.domain;
              mode = session.metadata.mode;
              date = session.metadata.timestamp;
              overallScoreSummary = switch (session.finalReport) {
                case (null) { "In progress" };
                case (?report) {
                  let technicalScore = (report.technicalScoreBreakdown.problemSolving + report.technicalScoreBreakdown.conceptualUnderstanding + report.technicalScoreBreakdown.depth + report.technicalScoreBreakdown.codingQuality) / 4;
                  technicalScore.toText();
                };
              };
              hasReport = switch (session.finalReport) {
                case (null) { false };
                case (_) { true };
              };
            };
            summaries.add(summary);
          }
        );
        summaries.toArray();
      };
    };
  };
};
