import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type UserId = Principal;
export type Time = bigint;
export type PostId = number;
export type CircleId = number;
export interface Value {
    id: PostId;
    circleId: CircleId;
    title?: string;
    likeCount: bigint;
    contentType: Variant_post_essay;
    body: string;
    createdAt: Time;
    author: UserId;
    readingTimeMinutes?: number;
    imageUrl?: ExternalBlob;
}
export interface View {
    id: CircleId;
    members: Array<UserId>;
    owner: UserId;
    name: string;
    createdAt: Time;
    description: string;
    isPrivate: boolean;
}
export interface UserProfile {
    bio: string;
    displayName: string;
    avatarUrl?: ExternalBlob;
    quietMode: boolean;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_post_essay {
    post = "post",
    essay = "essay"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCircle(name: string, description: string, isPrivate: boolean): Promise<CircleId>;
    createOrUpdateProfile(displayName: string, bio: string): Promise<void>;
    createPost(circleId: CircleId, contentType: Variant_post_essay, title: string | null, body: string, imageUrl: ExternalBlob | null, readingTimeMinutes: number | null): Promise<PostId>;
    deleteCircle(circleId: CircleId): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCircle(circleId: CircleId): Promise<View>;
    getPost(postId: PostId): Promise<Value>;
    getProfile(user: UserId): Promise<UserProfile>;
    getUserFeed(): Promise<Array<Value>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    joinCircle(circleId: CircleId): Promise<void>;
    leaveCircle(circleId: CircleId): Promise<void>;
    likePost(postId: PostId): Promise<void>;
    listPostsByCircle(circleId: CircleId): Promise<Array<Value>>;
    listPublicCircles(): Promise<Array<View>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    toggleQuietMode(): Promise<boolean>;
    unlikePost(postId: PostId): Promise<void>;
}
