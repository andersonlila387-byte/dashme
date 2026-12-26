import { sql } from "drizzle-orm";
import { boolean, check, index, integer, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

const ts = (name: string) => timestamp(name, { withTimezone: true });
const created = () => ts("created_at").notNull().defaultNow();

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").unique(), // optional, and only ever set once confirmed by a code
  suspendedAt: ts("suspended_at"),
  createdAt: created(),
});

export const profiles = pgTable("profiles", {
  userId: uuid("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  username: text("username").notNull().unique(), // always lower case
  displayName: text("display_name").notNull(),
  bio: text("bio").notNull().default(""),
  occasion: text("occasion"),
  avatar: text("avatar").notNull().default("blue"),
  createdAt: created(),
});

export const privacySettings = pgTable("profile_privacy_settings", {
  userId: uuid("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  published: boolean("published").notNull().default(true),
  acceptGreetings: boolean("accept_greetings").notNull().default(true),
  anonymousPolicy: text("anonymous_policy", { enum: ["everyone", "members", "off"] }).notNull().default("everyone"),
  showBio: boolean("show_bio").notNull().default(true),
  showOccasion: boolean("show_occasion").notNull().default(true),
  emailOnGreeting: boolean("email_on_greeting").notNull().default(true),
});

export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: ts("expires_at").notNull(),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

export const emailCodes = pgTable("email_codes", {
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  purpose: text("purpose", { enum: ["save", "restore"] }).notNull(),
  email: text("email").notNull(),
  codeHash: text("code_hash").notNull(),
  attempts: integer("attempts").notNull().default(0),
  expiresAt: ts("expires_at").notNull(),
}, (t) => [primaryKey({ columns: [t.userId, t.purpose] })]);

// recipientId is null for a standalone card, which is reached by its shareToken instead.
export const greetings = pgTable("greetings", {
  id: uuid("id").primaryKey().defaultRandom(),
  recipientId: uuid("recipient_id").references(() => users.id, { onDelete: "cascade" }),
  shareToken: text("share_token").unique(),
  senderUserId: uuid("sender_user_id").references(() => users.id, { onDelete: "set null" }),
  senderDevice: text("sender_device").notNull(), // keyed hash of a random browser id, for blocking
  senderName: text("sender_name"),
  anonymous: boolean("anonymous").notNull(),
  occasion: text("occasion").notNull(),
  theme: text("theme").notNull(),
  message: text("message").notNull(),
  openedAt: ts("opened_at"),
  deletedAt: ts("deleted_at"), // deleted from the inbox by the recipient
  removedAt: ts("removed_at"), // removed by a moderator
  createdAt: created(),
}, (t) => [
  index("greetings_inbox_idx").on(t.recipientId, t.createdAt),
  check("greetings_destination", sql`(${t.recipientId} is null) <> (${t.shareToken} is null)`),
]);

export const blocks = pgTable("blocks", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  senderUserId: uuid("sender_user_id").references(() => users.id, { onDelete: "cascade" }),
  senderDevice: text("sender_device").notNull(),
  label: text("label").notNull(), // what the recipient saw, never an anonymous sender's identity
  createdAt: created(),
}, (t) => [uniqueIndex("blocks_unique_idx").on(t.userId, t.senderDevice, t.label)]);

/** Where a member's gifts go. Shown to a giver only after they've opened a wish from this member. */
export const giftDetails = pgTable("gift_details", {
  userId: uuid("user_id").primaryKey().references(() => users.id, { onDelete: "cascade" }),
  bank: text("bank"),
  accountNumber: text("account_number"),
  accountName: text("account_name"),
  network: text("network"),
  phone: text("phone"),
  airtime: boolean("airtime").notNull().default(false),
  data: boolean("data").notNull().default(false),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});

/** A member's own wording for a wish. Without a row, the wish uses its standard text. */
export const wishes = pgTable("wishes", {
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  wish: text("wish").notNull(),
  message: text("message").notNull(),
}, (t) => [primaryKey({ columns: [t.userId, t.wish] })]);

export const wishOpens = pgTable("wish_opens", {
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }), // whose wish it is
  wish: text("wish").notNull(),
  device: text("device").notNull(),
  name: text("name").notNull(),
  createdAt: created(),
}, (t) => [primaryKey({ columns: [t.userId, t.wish, t.device] }), index("wish_opens_recent_idx").on(t.userId, t.createdAt)]);

/** What a giver says they sent. Only the receiver can say it arrived: we never see the money. */
export const gifts = pgTable("gifts", {
  id: uuid("id").primaryKey().defaultRandom(),
  recipientId: uuid("recipient_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  senderUserId: uuid("sender_user_id").references(() => users.id, { onDelete: "set null" }),
  senderDevice: text("sender_device").notNull(),
  senderName: text("sender_name").notNull(),
  kind: text("kind", { enum: ["money", "airtime", "data"] }).notNull(),
  amount: integer("amount"), // naira, for money and airtime
  plan: text("plan"), // for data, such as "2GB"
  note: text("note").notNull().default(""),
  status: text("status", { enum: ["sent", "received", "missing"] }).notNull().default("sent"),
  openedAt: ts("opened_at"),
  createdAt: created(),
}, (t) => [index("gifts_recipient_idx").on(t.recipientId, t.createdAt), index("gifts_recent_idx").on(t.createdAt)]);

export const reports = pgTable("reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  reporterUserId: uuid("reporter_user_id").references(() => users.id, { onDelete: "set null" }),
  greetingId: uuid("greeting_id").references(() => greetings.id, { onDelete: "cascade" }),
  profileUserId: uuid("profile_user_id").references(() => users.id, { onDelete: "cascade" }),
  reason: text("reason").notNull(),
  details: text("details").notNull().default(""),
  status: text("status", { enum: ["open", "actioned", "dismissed"] }).notNull().default("open"),
  createdAt: created(),
}, (t) => [index("reports_status_idx").on(t.status, t.createdAt)]);

// Administrators are separate from members: the list is ADMIN_EMAILS, and these only hold their codes and sign-ins.
export const adminCodes = pgTable("admin_codes", {
  email: text("email").primaryKey(),
  codeHash: text("code_hash").notNull(),
  attempts: integer("attempts").notNull().default(0),
  expiresAt: ts("expires_at").notNull(),
});
export const adminSessions = pgTable("admin_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  email: text("email").notNull(),
  expiresAt: ts("expires_at").notNull(),
});

export const adminAuditLogs = pgTable("admin_audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorEmail: text("actor_email").notNull(),
  action: text("action").notNull(),
  targetId: text("target_id").notNull(),
  reportId: uuid("report_id"),
  createdAt: created(),
});

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  expiresAt: ts("expires_at").notNull(),
});
