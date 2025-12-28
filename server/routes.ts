import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { openai } from "./replit_integrations/image/client"; // Reusing OpenAI client setup

// Mock content for simulation
const MOCK_POSTS = [
  "Omg literally dying 💀💀💀 this is so real fr fr no cap on god",
  "Just watched skibidi toilet episode 57 for the 10th time today... send help 🚽",
  "Rizz god in the chat?? Only in Ohio 💀 fanum tax incoming",
  "Thoughtful analysis on the current economic state of the Eurozone...", // Normal
  "Check out my new painting! Spent 40 hours on this.", // Normal
  "L + Ratio + Bozo + Touch Grass + You fell off",
  "Why is everyone so obsessed with grimace shake?? it tastes like purple",
  "Productivity tip: Wake up at 4am and stare at the wall for 2 hours to maximize grindset",
];

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Replit Auth setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // ACCOUNTS
  app.get(api.accounts.list.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const accounts = await storage.getLinkedAccounts(req.user.id);
    res.json(accounts);
  });

  app.post(api.accounts.create.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    try {
      const input = api.accounts.create.input.parse(req.body);
      const account = await storage.createLinkedAccount({
        ...input,
        userId: req.user.id,
      });
      res.status(201).json(account);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.delete(api.accounts.delete.path, async (req, res) => {
      if (!req.user) return res.status(401).json({ message: "Unauthorized" });
      await storage.deleteLinkedAccount(parseInt(req.params.id));
      res.status(204).send();
  });

  // POSTS & SCAN
  app.get(api.posts.list.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    // In a real app, verify account belongs to user
    const posts = await storage.getPosts(req.query.accountId ? parseInt(req.query.accountId as string) : undefined);
    res.json(posts);
  });

  app.post(api.posts.scan.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const { accountId } = req.body;
    const account = await storage.getLinkedAccount(accountId);
    
    if (!account) return res.status(404).json({ message: "Account not found" });

    // SIMULATE SCANNING: Generate some random posts and "analyze" them
    // In a real app, we'd fetch from Twitter/Insta API here.
    
    const newPostsData = [];
    
    // Pick 3-5 random mock posts
    const numPosts = Math.floor(Math.random() * 3) + 3;
    for (let i = 0; i < numPosts; i++) {
        const content = MOCK_POSTS[Math.floor(Math.random() * MOCK_POSTS.length)];
        
        let isBrainrot = false;
        let score = 0;
        let reasoning = "";

        try {
             const response = await openai.chat.completions.create({
                model: "gpt-5.1",
                messages: [{ role: "user", content: `Analyze the following social media post for "brainrot" content (low quality, mindless trends, heavy slang usage, skibidi toilet references, rizz, etc.). 
                
                Return a JSON object with:
                - isBrainrot: boolean
                - brainrotScore: number (0-100, where 100 is pure brainrot)
                - analysisReasoning: string (short explanation)
                
                Post content: "${content}"` }],
                response_format: { type: "json_object" },
            });
            const result = JSON.parse(response.choices[0]?.message?.content || "{}");
            isBrainrot = result.isBrainrot;
            score = result.brainrotScore;
            reasoning = result.analysisReasoning;
        } catch (e) {
            console.error("OpenAI analysis failed, falling back to heuristics", e);
             // Fallback heuristics
             isBrainrot = content.toLowerCase().includes("skibidi") || 
                          content.toLowerCase().includes("rizz") ||
                          content.toLowerCase().includes("no cap") ||
                          content.toLowerCase().includes("ratio") ||
                          content.toLowerCase().includes("deadass") ||
                          content.includes("💀");
                          
            score = isBrainrot ? Math.floor(Math.random() * 40) + 60 : Math.floor(Math.random() * 20);
            reasoning = isBrainrot 
                ? "High concentration of internet slang and Gen Alpha terminology detected. Low semantic value." 
                : "Content appears structurally sound and conveys coherent meaning.";
        }
                          
        newPostsData.push({
            linkedAccountId: accountId,
            content: content,
            status: "scanned",
            isBrainrot: isBrainrot,
            brainrotScore: score,
            analysisReasoning: reasoning,
            platformPostId: `mock_${Date.now()}_${i}`
        });
    }

    await storage.bulkCreatePosts(newPostsData);

    res.json({ message: "Scan complete", scannedCount: newPostsData.length });
  });

  app.delete(api.posts.delete.path, async (req, res) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    const updated = await storage.updatePostStatus(parseInt(req.params.id), "removed");
    res.json(updated);
  });

  return httpServer;
}
