import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const songRequests = pgTable("song_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requesterName: text("requester_name").notNull(),
  songTitle: text("song_title").notNull(),
  artist: text("artist").notNull(),
  youtubeUrl: text("youtube_url"),
  youtubeThumbnail: text("youtube_thumbnail"),
  youtubeDuration: text("youtube_duration"),
  status: text("status").notNull().default("pending"), // pending, playing, played, dismissed
  djFeedback: text("dj_feedback"), // Optional feedback from DJ when dismissing
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  playedAt: timestamp("played_at"),
});

export const votes = pgTable("votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  songRequestId: varchar("song_request_id").references(() => songRequests.id).notNull(),
  ipAddress: text("ip_address").notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const tips = pgTable("tips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tipper: text("tipper").notNull(), // table number or name
  amount: integer("amount").notNull(), // amount in KSH
  message: text("message"), // optional tip message
  darajaCheckoutRequestId: text("daraja_checkout_request_id"), // M-Pesa checkout request ID
  mpesaReceiptNumber: text("mpesa_receipt_number"), // M-Pesa receipt number when completed
  phoneNumber: text("phone_number"), // Phone number used for M-Pesa
  currency: text("currency").notNull().default("KSH"),
  status: text("status").notNull().default("pending"), // pending, completed, failed
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const feedback = pgTable("feedback", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  submitter: text("submitter").notNull(), // table number or name
  type: text("type").notNull(), // suggestion, complaint, compliment
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("new"), // new, reviewed, implemented
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

export const songRequestsRelations = relations(songRequests, ({ many }) => ({
  votes: many(votes),
}));

export const votesRelations = relations(votes, ({ one }) => ({
  songRequest: one(songRequests, {
    fields: [votes.songRequestId],
    references: [songRequests.id],
  }),
}));

// No relations needed for tips and feedback as they are standalone

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertSongRequestSchema = createInsertSchema(songRequests).pick({
  requesterName: true,
  songTitle: true,
  artist: true,
});

export const insertVoteSchema = createInsertSchema(votes).pick({
  songRequestId: true,
});

export const insertTipSchema = createInsertSchema(tips).pick({
  tipper: true,
  amount: true,
  message: true,
}).extend({
  phoneNumber: z.string().regex(/^254\d{9}$/, "Phone number must be in format 254XXXXXXXXX"),
});

export const insertFeedbackSchema = createInsertSchema(feedback).pick({
  submitter: true,
  type: true,
  title: true,
  description: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type SongRequest = typeof songRequests.$inferSelect;
export type InsertSongRequest = z.infer<typeof insertSongRequestSchema>;
export type Vote = typeof votes.$inferSelect;
export type InsertVote = z.infer<typeof insertVoteSchema>;
export type Tip = typeof tips.$inferSelect;
export type InsertTip = z.infer<typeof insertTipSchema>;
export type Feedback = typeof feedback.$inferSelect;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;

export type SongRequestWithVotes = SongRequest & {
  voteCount: number;
};
