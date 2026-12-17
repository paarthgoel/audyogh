import type { Lead, LeadMessage, Listing, Park, Signal, User } from "../types";

export interface Proof {
  interested: number;
  interestedWeek: number;
  enquiriesWeek: number;
  siteVisitsWeek: number;
  viewsWeek: number;
}

/** Storage contract. Both the demo (memory) and MongoDB backends implement it. */
export interface Repo {
  listings: {
    published(): Promise<Listing[]>;
    bySlug(slug: string): Promise<Listing | undefined>;
    byId(id: string): Promise<Listing | undefined>;
    byOwner(ownerId: string): Promise<Listing[]>;
    byStatus(status: Listing["status"]): Promise<Listing[]>;
    insert(l: Listing): Promise<void>;
    update(id: string, patch: Partial<Listing>): Promise<Listing | undefined>;
    slugTaken(slug: string): Promise<boolean>;
  };
  parks: {
    all(): Promise<Park[]>;
    bySlug(slug: string): Promise<Park | undefined>;
    byId(id: string): Promise<Park | undefined>;
  };
  users: {
    byId(id: string): Promise<User | undefined>;
    byEmail(email: string): Promise<User | undefined>;
    byHandle(handle: string): Promise<User | undefined>;
    brokers(): Promise<User[]>;
    insert(u: User): Promise<void>;
    handleTaken(handle: string): Promise<boolean>;
  };
  leads: {
    insert(l: Lead): Promise<void>;
    list(filter: { ownerId?: string }): Promise<Lead[]>;
    byId(id: string): Promise<Lead | undefined>;
    setStatus(id: string, status: Lead["status"]): Promise<void>;
    byBuyer(buyerVid: string): Promise<Lead[]>;
    update(id: string, patch: Partial<Pick<Lead, "share" | "status">>): Promise<void>;
    addMessage(id: string, message: LeadMessage): Promise<void>;
  };
  signals: {
    hasInterest(listingId: string, visitorId: string): Promise<boolean>;
    toggleInterest(listingId: string, visitorId: string, refHandle?: string): Promise<boolean>;
    recordView(listingId: string, visitorId: string, refHandle?: string): Promise<void>;
    proof(listingIds: string[]): Promise<Record<string, Proof>>;
  };
}

export type { Signal };
