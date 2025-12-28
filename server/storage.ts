import { db } from "./db";
import {
  users, linkedAccounts, posts,
  type User, type InsertUser,
  type LinkedAccount, type InsertLinkedAccount,
  type Post, type InsertPost
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Accounts
  getLinkedAccounts(userId: number): Promise<LinkedAccount[]>;
  getLinkedAccount(id: number): Promise<LinkedAccount | undefined>;
  createLinkedAccount(account: InsertLinkedAccount): Promise<LinkedAccount>;
  deleteLinkedAccount(id: number): Promise<void>;

  // Posts
  getPosts(accountId?: number): Promise<Post[]>;
  getPost(id: number): Promise<Post | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  updatePostStatus(id: number, status: string): Promise<Post>;
  
  // For Mocking/Seeding during scan
  bulkCreatePosts(newPosts: InsertPost[]): Promise<Post[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getLinkedAccounts(userId: number): Promise<LinkedAccount[]> {
    return await db.select().from(linkedAccounts).where(eq(linkedAccounts.userId, userId));
  }

  async getLinkedAccount(id: number): Promise<LinkedAccount | undefined> {
    const [account] = await db.select().from(linkedAccounts).where(eq(linkedAccounts.id, id));
    return account;
  }

  async createLinkedAccount(account: InsertLinkedAccount): Promise<LinkedAccount> {
    const [newAccount] = await db.insert(linkedAccounts).values(account).returning();
    return newAccount;
  }

  async deleteLinkedAccount(id: number): Promise<void> {
    await db.delete(linkedAccounts).where(eq(linkedAccounts.id, id));
  }

  async getPosts(accountId?: number): Promise<Post[]> {
    if (accountId) {
      return await db.select().from(posts).where(eq(posts.linkedAccountId, accountId)).orderBy(desc(posts.id));
    }
    return await db.select().from(posts).orderBy(desc(posts.id));
  }

  async getPost(id: number): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async createPost(post: InsertPost): Promise<Post> {
    const [newPost] = await db.insert(posts).values(post).returning();
    return newPost;
  }

  async updatePostStatus(id: number, status: string): Promise<Post> {
    const [updated] = await db.update(posts)
      .set({ status })
      .where(eq(posts.id, id))
      .returning();
    return updated;
  }

  async bulkCreatePosts(newPosts: InsertPost[]): Promise<Post[]> {
    return await db.insert(posts).values(newPosts).returning();
  }
}

export const storage = new DatabaseStorage();
