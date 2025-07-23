import {
  users, campaigns, campaignMembers, monsters, spells, characters, locations, npcs, shops,
  combatEncounters, notes, serverSessions,
  type User, type UpsertUser, type Campaign, type InsertCampaign,
  type CampaignMember, type InsertCampaignMember,
  type Monster, type InsertMonster, type Spell, type InsertSpell,
  type Character, type InsertCharacter, type Location, type InsertLocation,
  type Npc, type InsertNpc, type Shop, type InsertShop,
  type CombatEncounter, type InsertCombatEncounter,
  type Note, type InsertNote, type ServerSession, type InsertServerSession
} from "@shared/schema";

import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Campaigns
  getCampaigns(dmId: string): Promise<Campaign[]>;
  getCampaign(id: number): Promise<Campaign | undefined>;
  createCampaign(campaign: InsertCampaign): Promise<Campaign>;
  updateCampaign(id: number, campaign: Partial<Campaign>): Promise<Campaign | undefined>;

  // Campaign Members
  getCampaignMembers(campaignId: number): Promise<CampaignMember[]>;
  addCampaignMember(member: InsertCampaignMember): Promise<CampaignMember>;
  removeCampaignMember(campaignId: number, userId: string): Promise<boolean>;
  getUserRole(userId: string, campaignId: number): Promise<string | undefined>;

  // Monsters
  getMonsters(campaignId?: number): Promise<Monster[]>;
  getMonster(id: number): Promise<Monster | undefined>;
  createMonster(monster: InsertMonster): Promise<Monster>;
  updateMonster(id: number, monster: Partial<Monster>): Promise<Monster | undefined>;
  deleteMonster(id: number): Promise<boolean>;

  // Spells
  getSpells(campaignId?: number): Promise<Spell[]>;
  getSpell(id: number): Promise<Spell | undefined>;
  createSpell(spell: InsertSpell): Promise<Spell>;
  updateSpell(id: number, spell: Partial<Spell>): Promise<Spell | undefined>;
  deleteSpell(id: number): Promise<boolean>;

  // Characters
  getCharacters(campaignId: number): Promise<Character[]>;
  getCharacter(id: number): Promise<Character | undefined>;
  createCharacter(character: InsertCharacter): Promise<Character>;
  updateCharacter(id: number, character: Partial<Character>): Promise<Character | undefined>;
  deleteCharacter(id: number): Promise<boolean>;

  // Locations
  getLocations(campaignId: number): Promise<Location[]>;
  getLocation(id: number): Promise<Location | undefined>;
  createLocation(location: InsertLocation): Promise<Location>;
  updateLocation(id: number, location: Partial<Location>): Promise<Location | undefined>;
  deleteLocation(id: number): Promise<boolean>;

  // NPCs
  getNpcs(campaignId: number): Promise<Npc[]>;
  getNpc(id: number): Promise<Npc | undefined>;
  createNpc(npc: InsertNpc): Promise<Npc>;
  updateNpc(id: number, npc: Partial<Npc>): Promise<Npc | undefined>;
  deleteNpc(id: number): Promise<boolean>;

  // Shops
  getShops(campaignId: number): Promise<Shop[]>;
  getShop(id: number): Promise<Shop | undefined>;
  createShop(shop: InsertShop): Promise<Shop>;
  updateShop(id: number, shop: Partial<Shop>): Promise<Shop | undefined>;
  deleteShop(id: number): Promise<boolean>;

  // Combat Encounters
  getCombatEncounters(campaignId: number): Promise<CombatEncounter[]>;
  getActiveCombatEncounter(campaignId: number): Promise<CombatEncounter | undefined>;
  getCombatEncounter(id: number): Promise<CombatEncounter | undefined>;
  createCombatEncounter(encounter: InsertCombatEncounter): Promise<CombatEncounter>;
  updateCombatEncounter(id: number, encounter: Partial<CombatEncounter>): Promise<CombatEncounter | undefined>;
  deleteCombatEncounter(id: number): Promise<boolean>;

  // Notes
  getNotes(campaignId: number, type?: string): Promise<Note[]>;
  getNote(id: number): Promise<Note | undefined>;
  createNote(note: InsertNote): Promise<Note>;
  updateNote(id: number, note: Partial<Note>): Promise<Note | undefined>;
  deleteNote(id: number): Promise<boolean>;

  // Server Sessions
  getServerSession(campaignId: number): Promise<ServerSession | undefined>;
  createServerSession(session: InsertServerSession): Promise<ServerSession>;
  updateServerSession(id: number, session: Partial<ServerSession>): Promise<ServerSession | undefined>;
  deleteServerSession(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Campaigns
  async getCampaigns(dmId: string): Promise<Campaign[]> {
    return await db.select().from(campaigns).where(eq(campaigns.dmId, dmId));
  }

  async getCampaign(id: number): Promise<Campaign | undefined> {
    const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, id));
    return campaign;
  }

  async createCampaign(campaign: InsertCampaign): Promise<Campaign> {
    const [newCampaign] = await db.insert(campaigns).values(campaign).returning();
    return newCampaign;
  }

  async updateCampaign(id: number, update: Partial<Campaign>): Promise<Campaign | undefined> {
    const [updated] = await db.update(campaigns).set(update).where(eq(campaigns.id, id)).returning();
    return updated;
  }

  // Campaign Members
  async getCampaignMembers(campaignId: number): Promise<CampaignMember[]> {
    return await db.select().from(campaignMembers).where(eq(campaignMembers.campaignId, campaignId));
  }

  async addCampaignMember(member: InsertCampaignMember): Promise<CampaignMember> {
    const [newMember] = await db.insert(campaignMembers).values(member).returning();
    return newMember;
  }

  async removeCampaignMember(campaignId: number, userId: string): Promise<boolean> {
    const result = await db.delete(campaignMembers)
      .where(and(eq(campaignMembers.campaignId, campaignId), eq(campaignMembers.userId, userId)));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  async getUserRole(userId: string, campaignId: number): Promise<string | undefined> {
    const [member] = await db.select().from(campaignMembers)
      .where(and(eq(campaignMembers.userId, userId), eq(campaignMembers.campaignId, campaignId)));
    return member?.role;
  }

  // Monsters - stub implementation for now  
  async getMonsters(campaignId?: number): Promise<Monster[]> {
    if (campaignId) {
      return await db.select().from(monsters).where(eq(monsters.campaignId, campaignId));
    }
    return await db.select().from(monsters);
  }

  async getMonster(id: number): Promise<Monster | undefined> {
    const [monster] = await db.select().from(monsters).where(eq(monsters.id, id));
    return monster;
  }

  async createMonster(monster: InsertMonster): Promise<Monster> {
    const [newMonster] = await db.insert(monsters).values(monster).returning();
    return newMonster;
  }

  async updateMonster(id: number, update: Partial<Monster>): Promise<Monster | undefined> {
    const [updated] = await db.update(monsters).set(update).where(eq(monsters.id, id)).returning();
    return updated;
  }

  async deleteMonster(id: number): Promise<boolean> {
    const result = await db.delete(monsters).where(eq(monsters.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Stub implementations for remaining methods
  async getSpells(): Promise<Spell[]> { return []; }
  async getSpell(): Promise<Spell | undefined> { return undefined; }
  async createSpell(): Promise<Spell> { throw new Error("Not implemented"); }
  async updateSpell(): Promise<Spell | undefined> { return undefined; }
  async deleteSpell(): Promise<boolean> { return false; }

  async getCharacters(): Promise<Character[]> { return []; }
  async getCharacter(): Promise<Character | undefined> { return undefined; }
  async createCharacter(): Promise<Character> { throw new Error("Not implemented"); }
  async updateCharacter(): Promise<Character | undefined> { return undefined; }
  async deleteCharacter(): Promise<boolean> { return false; }

  async getLocations(): Promise<Location[]> { return []; }
  async getLocation(): Promise<Location | undefined> { return undefined; }
  async createLocation(): Promise<Location> { throw new Error("Not implemented"); }
  async updateLocation(): Promise<Location | undefined> { return undefined; }
  async deleteLocation(): Promise<boolean> { return false; }

  async getNpcs(): Promise<Npc[]> { return []; }
  async getNpc(): Promise<Npc | undefined> { return undefined; }
  async createNpc(): Promise<Npc> { throw new Error("Not implemented"); }
  async updateNpc(): Promise<Npc | undefined> { return undefined; }
  async deleteNpc(): Promise<boolean> { return false; }

  async getShops(): Promise<Shop[]> { return []; }
  async getShop(): Promise<Shop | undefined> { return undefined; }
  async createShop(): Promise<Shop> { throw new Error("Not implemented"); }
  async updateShop(): Promise<Shop | undefined> { return undefined; }
  async deleteShop(): Promise<boolean> { return false; }

  async getCombatEncounters(): Promise<CombatEncounter[]> { return []; }
  async getActiveCombatEncounter(): Promise<CombatEncounter | undefined> { return undefined; }
  async getCombatEncounter(): Promise<CombatEncounter | undefined> { return undefined; }
  async createCombatEncounter(): Promise<CombatEncounter> { throw new Error("Not implemented"); }
  async updateCombatEncounter(): Promise<CombatEncounter | undefined> { return undefined; }
  async deleteCombatEncounter(): Promise<boolean> { return false; }

  async getNotes(): Promise<Note[]> { return []; }
  async getNote(): Promise<Note | undefined> { return undefined; }
  async createNote(): Promise<Note> { throw new Error("Not implemented"); }
  async updateNote(): Promise<Note | undefined> { return undefined; }
  async deleteNote(): Promise<boolean> { return false; }

  async getServerSession(): Promise<ServerSession | undefined> { return undefined; }
  async createServerSession(): Promise<ServerSession> { throw new Error("Not implemented"); }
  async updateServerSession(): Promise<ServerSession | undefined> { return undefined; }
  async deleteServerSession(): Promise<boolean> { return false; }
}

export const storage = new DatabaseStorage();