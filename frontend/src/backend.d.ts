import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface SessionMetadata {
    domain: string;
    difficulty: string;
    mode: string;
    companyStyle: string;
    timestamp: bigint;
}
export interface QuestionAnswerEntry {
    questionText: string;
    technicalScore: bigint;
    communicationScore: bigint;
    candidateAnswer: string;
}
export interface PerformanceReport {
    recommendedTopics: Array<string>;
    interviewSummary: {
        domain: string;
        difficultyReached: string;
        mode: string;
        companyStyle: string;
    };
    strengths: Array<string>;
    communicationScoreTable: {
        structure: bigint;
        clarity: bigint;
        confidence: bigint;
        technicalVocabulary: bigint;
    };
    technicalScoreBreakdown: {
        problemSolving: bigint;
        codingQuality: bigint;
        conceptualUnderstanding: bigint;
        depth: bigint;
    };
    improvementRoadmap: string;
    areasOfImprovement: Array<string>;
    behavioralAnalysis: {
        focusLevel: bigint;
        cheatingSuspicionLevel: bigint;
        tabSwitchCount: bigint;
    };
}
export interface UserProfile {
    name: string;
}
export interface InterviewSession {
    metadata: SessionMetadata;
    finalReport?: PerformanceReport;
    qnaHistory: Array<QuestionAnswerEntry>;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    appendQnaEntry(qnaEntry: QuestionAnswerEntry): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createSession(metadata: SessionMetadata): Promise<void>;
    getAllReports(): Promise<Array<PerformanceReport>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getSessionHistory(): Promise<Array<InterviewSession>>;
    getSessionMetadata(): Promise<Array<SessionMetadata>>;
    getSessionSummaries(): Promise<Array<{
        domain: string;
        date: bigint;
        hasReport: boolean;
        mode: string;
        overallScoreSummary: string;
    }>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveFinalReport(report: PerformanceReport): Promise<void>;
}
