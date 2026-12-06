import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ChatSession } from "./types.js";

export interface ChatStorage {
  loadAllSessions(): Promise<ChatSession[]>;
  getSessionById(sessionId: string): Promise<ChatSession | undefined>;
  saveSession(session: ChatSession): Promise<ChatSession[]>;
  deleteSession(sessionId: string): Promise<ChatSession[]>;
}

function sortNewestFirst(sessions: ChatSession[]): ChatSession[] {
  return [...sessions].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export class FileChatStorage implements ChatStorage {
  private readonly filePath: string;

  constructor(
    filePath = path.resolve(process.cwd(), ".mise-data/sessions.json")
  ) {
    this.filePath = filePath;
  }

  async loadAllSessions(): Promise<ChatSession[]> {
    try {
      const raw = await readFile(this.filePath, "utf8");
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return sortNewestFirst(parsed as ChatSession[]);
    } catch {
      return [];
    }
  }

  async getSessionById(sessionId: string): Promise<ChatSession | undefined> {
    const sessions = await this.loadAllSessions();
    return sessions.find((session) => session.id === sessionId);
  }

  async saveSession(session: ChatSession): Promise<ChatSession[]> {
    const sessions = await this.loadAllSessions();
    const updatedSession: ChatSession = {
      ...session,
      updatedAt: new Date().toISOString(),
    };

    const index = sessions.findIndex((item) => item.id === updatedSession.id);
    const nextSessions =
      index >= 0
        ? sessions.map((item, i) => (i === index ? updatedSession : item))
        : [updatedSession, ...sessions];

    const sorted = sortNewestFirst(nextSessions);
    await mkdir(path.dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(sorted, null, 2), "utf8");
    return sorted;
  }

  async deleteSession(sessionId: string): Promise<ChatSession[]> {
    const sessions = await this.loadAllSessions();
    const remaining = sessions.filter((session) => session.id !== sessionId);
    await mkdir(path.dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(remaining, null, 2), "utf8");
    return remaining;
  }
}
