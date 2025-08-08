import { 
  users, 
  songRequests, 
  votes,
  tips,
  feedback,
  type User, 
  type InsertUser,
  type SongRequest,
  type InsertSongRequest,
  type Vote,
  type InsertVote,
  type SongRequestWithVotes,
  type Tip,
  type InsertTip,
  type Feedback,
  type InsertFeedback
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Song request methods
  createSongRequest(request: InsertSongRequest & { youtubeUrl?: string; youtubeThumbnail?: string; youtubeDuration?: string }): Promise<SongRequest>;
  getSongRequests(): Promise<SongRequestWithVotes[]>;
  getSongRequestById(id: string): Promise<SongRequest | undefined>;
  updateSongRequestStatus(id: string, status: string, playedAt?: Date, djFeedback?: string): Promise<SongRequest | undefined>;
  deleteSongRequest(id: string): Promise<void>;
  
  // Vote methods
  createVote(vote: InsertVote & { ipAddress: string }): Promise<Vote>;
  getVotesByRequest(songRequestId: string): Promise<Vote[]>;
  hasUserVoted(songRequestId: string, ipAddress: string): Promise<boolean>;
  
  // Stats methods
  getStats(): Promise<{ totalRequests: number; totalVotes: number; activeUsers: number }>;
  
  // Tip methods
  createTip(tip: InsertTip & { darajaCheckoutRequestId?: string; phoneNumber?: string }): Promise<Tip>;
  getTips(): Promise<Tip[]>;
  updateTipStatus(id: string, status: string): Promise<Tip | undefined>;
  
  // Feedback methods
  createFeedback(feedback: InsertFeedback): Promise<Feedback>;
  getFeedback(): Promise<Feedback[]>;
  updateFeedbackStatus(id: string, status: string): Promise<Feedback | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createSongRequest(request: InsertSongRequest & { youtubeUrl?: string; youtubeThumbnail?: string; youtubeDuration?: string }): Promise<SongRequest> {
    const [songRequest] = await db
      .insert(songRequests)
      .values(request)
      .returning();
    return songRequest;
  }

  async getSongRequests(): Promise<SongRequestWithVotes[]> {
    const requests = await db
      .select({
        id: songRequests.id,
        requesterName: songRequests.requesterName,
        songTitle: songRequests.songTitle,
        artist: songRequests.artist,
        youtubeUrl: songRequests.youtubeUrl,
        youtubeThumbnail: songRequests.youtubeThumbnail,
        youtubeDuration: songRequests.youtubeDuration,
        status: songRequests.status,
        djFeedback: songRequests.djFeedback,
        createdAt: songRequests.createdAt,
        playedAt: songRequests.playedAt,
        voteCount: sql<number>`count(${votes.id})`.as('voteCount'),
      })
      .from(songRequests)
      .leftJoin(votes, eq(votes.songRequestId, songRequests.id))
      .groupBy(songRequests.id)
      .orderBy(sql<number>`count(${votes.id})`, desc(songRequests.createdAt));
    
    return requests;
  }

  async getSongRequestById(id: string): Promise<SongRequest | undefined> {
    const [request] = await db.select().from(songRequests).where(eq(songRequests.id, id));
    return request || undefined;
  }

  async updateSongRequestStatus(id: string, status: string, playedAt?: Date, djFeedback?: string): Promise<SongRequest | undefined> {
    const [updated] = await db
      .update(songRequests)
      .set({ status, playedAt, djFeedback })
      .where(eq(songRequests.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteSongRequest(id: string): Promise<void> {
    await db.delete(votes).where(eq(votes.songRequestId, id));
    await db.delete(songRequests).where(eq(songRequests.id, id));
  }

  async createVote(vote: InsertVote & { ipAddress: string }): Promise<Vote> {
    const [newVote] = await db
      .insert(votes)
      .values(vote)
      .returning();
    return newVote;
  }

  async getVotesByRequest(songRequestId: string): Promise<Vote[]> {
    return await db.select().from(votes).where(eq(votes.songRequestId, songRequestId));
  }

  async hasUserVoted(songRequestId: string, ipAddress: string): Promise<boolean> {
    const [vote] = await db
      .select()
      .from(votes)
      .where(and(
        eq(votes.songRequestId, songRequestId),
        eq(votes.ipAddress, ipAddress)
      ));
    return !!vote;
  }

  async getStats(): Promise<{ totalRequests: number; totalVotes: number; activeUsers: number }> {
    const [requestCount] = await db.select({ count: sql<number>`count(*)` }).from(songRequests);
    const [voteCount] = await db.select({ count: sql<number>`count(*)` }).from(votes);
    
    // Active users approximation based on unique IP addresses in last hour
    const [activeUserCount] = await db
      .select({ count: sql<number>`count(distinct ${votes.ipAddress})` })
      .from(votes)
      .where(sql`${votes.createdAt} > now() - interval '1 hour'`);
    
    return {
      totalRequests: requestCount.count,
      totalVotes: voteCount.count,
      activeUsers: activeUserCount.count,
    };
  }

  async createTip(tip: InsertTip & { darajaCheckoutRequestId?: string; phoneNumber?: string }): Promise<Tip> {
    const [newTip] = await db
      .insert(tips)
      .values({
        ...tip,
        currency: 'KSH' // Always set currency to KSH for Kenya
      })
      .returning();
    return newTip;
  }

  async getTips(): Promise<Tip[]> {
    return await db.select().from(tips).orderBy(desc(tips.createdAt));
  }

  async updateTipStatus(id: string, status: string): Promise<Tip | undefined> {
    const [updated] = await db
      .update(tips)
      .set({ status })
      .where(eq(tips.id, id))
      .returning();
    return updated || undefined;
  }

  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> {
    const [newFeedback] = await db
      .insert(feedback)
      .values(feedbackData)
      .returning();
    return newFeedback;
  }

  async getFeedback(): Promise<Feedback[]> {
    return await db.select().from(feedback).orderBy(desc(feedback.createdAt));
  }

  async updateFeedbackStatus(id: string, status: string): Promise<Feedback | undefined> {
    const [updated] = await db
      .update(feedback)
      .set({ status })
      .where(eq(feedback.id, id))
      .returning();
    return updated || undefined;
  }
}

export const storage = new DatabaseStorage();
