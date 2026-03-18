import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface HabitDayEntry {
    meditation: boolean;
    waterGlasses: bigint;
    dailyGoal: string;
    date: string;
    exercise: boolean;
    studyHours: bigint;
    noPhoneBeforeSleep: boolean;
    reflection: string;
}
export interface UserProfile {
    name: string;
}
export interface Streaks {
    exerciseStreak: bigint;
    meditationStreak: bigint;
    noPhoneStreak: bigint;
    studyStreak: bigint;
    waterStreak: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    calculateStreaks(): Promise<Streaks>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEntriesInRange(startDate: string, endDate: string): Promise<Array<HabitDayEntry>>;
    getEntry(date: string): Promise<HabitDayEntry | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveOrUpdateEntry(date: string, entry: HabitDayEntry): Promise<void>;
}
