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

  // Stub implementations for remaining methods - to be implemented later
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
}

  // Campaign Members
  async getCampaignMembers(campaignId: number): Promise<CampaignMember[]> {
    return Array.from(this.campaignMembers.values()).filter(member => member.campaignId === campaignId);
  }

  async addCampaignMember(insertMember: InsertCampaignMember): Promise<CampaignMember> {
    const id = this.getNextId();
    const member: CampaignMember = { 
      ...insertMember, 
      id,
      joinedAt: new Date()
    };
    this.campaignMembers.set(id, member);
    return member;
  }

  async removeCampaignMember(campaignId: number, userId: number): Promise<boolean> {
    const member = Array.from(this.campaignMembers.values()).find(
      m => m.campaignId === campaignId && m.userId === userId
    );
    if (member) {
      return this.campaignMembers.delete(member.id);
    }
    return false;
  }

  async getUserRole(userId: number, campaignId: number): Promise<string | undefined> {
    const member = Array.from(this.campaignMembers.values()).find(
      m => m.campaignId === campaignId && m.userId === userId
    );
    return member?.role;
  }

  // Monsters
  async getMonsters(campaignId?: number): Promise<Monster[]> {
    const allMonsters = Array.from(this.monsters.values());
    if (campaignId !== undefined) {
      return allMonsters.filter(monster => monster.campaignId === campaignId || !monster.isCustom);
    }
    return allMonsters;
  }

  async getMonster(id: number): Promise<Monster | undefined> {
    return this.monsters.get(id);
  }

  async createMonster(insertMonster: InsertMonster): Promise<Monster> {
    const id = this.getNextId();
    const monster: Monster = { 
      ...insertMonster, 
      id,
      campaignId: insertMonster.campaignId || null,
      skills: insertMonster.skills || null,
      damageResistances: insertMonster.damageResistances || null,
      damageImmunities: insertMonster.damageImmunities || null,
      conditionImmunities: insertMonster.conditionImmunities || null,
      senses: insertMonster.senses || null,
      languages: insertMonster.languages || null,
      actions: insertMonster.actions || null,
      traits: insertMonster.traits || null,
      isCustom: insertMonster.isCustom || null
    };
    this.monsters.set(id, monster);
    return monster;
  }

  async updateMonster(id: number, update: Partial<Monster>): Promise<Monster | undefined> {
    const monster = this.monsters.get(id);
    if (!monster) return undefined;
    
    const updated = { ...monster, ...update };
    this.monsters.set(id, updated);
    return updated;
  }

  async deleteMonster(id: number): Promise<boolean> {
    return this.monsters.delete(id);
  }

  // Spells
  async getSpells(campaignId?: number): Promise<Spell[]> {
    const allSpells = Array.from(this.spells.values());
    if (campaignId !== undefined) {
      return allSpells.filter(spell => spell.campaignId === campaignId || !spell.isCustom);
    }
    return allSpells;
  }

  async getSpell(id: number): Promise<Spell | undefined> {
    return this.spells.get(id);
  }

  async createSpell(insertSpell: InsertSpell): Promise<Spell> {
    const id = this.getNextId();
    const spell: Spell = { 
      ...insertSpell, 
      id,
      campaignId: insertSpell.campaignId || null,
      isCustom: insertSpell.isCustom || null,
      higherLevel: insertSpell.higherLevel || null
    };
    this.spells.set(id, spell);
    return spell;
  }

  async updateSpell(id: number, update: Partial<Spell>): Promise<Spell | undefined> {
    const spell = this.spells.get(id);
    if (!spell) return undefined;
    
    const updated = { ...spell, ...update };
    this.spells.set(id, updated);
    return updated;
  }

  async deleteSpell(id: number): Promise<boolean> {
    return this.spells.delete(id);
  }

  // Characters
  async getCharacters(campaignId: number): Promise<Character[]> {
    return Array.from(this.characters.values()).filter(character => character.campaignId === campaignId);
  }

  async getCharacter(id: number): Promise<Character | undefined> {
    return this.characters.get(id);
  }

  async createCharacter(insertCharacter: InsertCharacter): Promise<Character> {
    const id = this.getNextId();
    const character: Character = { 
      ...insertCharacter, 
      id,
      campaignId: insertCharacter.campaignId || null,
      skills: insertCharacter.skills || null,
      features: insertCharacter.features || null,
      equipment: insertCharacter.equipment || null,
      spells: insertCharacter.spells || null,
      userId: insertCharacter.userId || null,
      playerName: insertCharacter.playerName || null
    };
    this.characters.set(id, character);
    return character;
  }

  async updateCharacter(id: number, update: Partial<Character>): Promise<Character | undefined> {
    const character = this.characters.get(id);
    if (!character) return undefined;
    
    const updated = { ...character, ...update };
    this.characters.set(id, updated);
    return updated;
  }

  async deleteCharacter(id: number): Promise<boolean> {
    return this.characters.delete(id);
  }

  // Locations
  async getLocations(campaignId: number): Promise<Location[]> {
    return Array.from(this.locations.values()).filter(location => location.campaignId === campaignId);
  }

  async getLocation(id: number): Promise<Location | undefined> {
    return this.locations.get(id);
  }

  async createLocation(insertLocation: InsertLocation): Promise<Location> {
    const id = this.getNextId();
    const location: Location = { 
      ...insertLocation, 
      id,
      description: insertLocation.description || null,
      notes: insertLocation.notes || null,
      npcs: insertLocation.npcs || null,
      shops: insertLocation.shops || null,
      encounters: insertLocation.encounters || null
    };
    this.locations.set(id, location);
    return location;
  }

  async updateLocation(id: number, update: Partial<Location>): Promise<Location | undefined> {
    const location = this.locations.get(id);
    if (!location) return undefined;
    
    const updated = { ...location, ...update };
    this.locations.set(id, updated);
    return updated;
  }

  async deleteLocation(id: number): Promise<boolean> {
    return this.locations.delete(id);
  }

  // NPCs
  async getNpcs(campaignId: number): Promise<Npc[]> {
    return Array.from(this.npcs.values()).filter(npc => npc.campaignId === campaignId);
  }

  async getNpc(id: number): Promise<Npc | undefined> {
    return this.npcs.get(id);
  }

  async createNpc(insertNpc: InsertNpc): Promise<Npc> {
    const id = this.getNextId();
    const npc: Npc = { 
      ...insertNpc, 
      id,
      description: insertNpc.description || null,
      stats: insertNpc.stats || null,
      race: insertNpc.race || null,
      notes: insertNpc.notes || null,
      occupation: insertNpc.occupation || null,
      personality: insertNpc.personality || null,
      locationId: insertNpc.locationId || null
    };
    this.npcs.set(id, npc);
    return npc;
  }

  async updateNpc(id: number, update: Partial<Npc>): Promise<Npc | undefined> {
    const npc = this.npcs.get(id);
    if (!npc) return undefined;
    
    const updated = { ...npc, ...update };
    this.npcs.set(id, updated);
    return updated;
  }

  async deleteNpc(id: number): Promise<boolean> {
    return this.npcs.delete(id);
  }

  // Shops
  async getShops(campaignId: number): Promise<Shop[]> {
    return Array.from(this.shops.values()).filter(shop => shop.campaignId === campaignId);
  }

  async getShop(id: number): Promise<Shop | undefined> {
    return this.shops.get(id);
  }

  async createShop(insertShop: InsertShop): Promise<Shop> {
    const id = this.getNextId();
    const shop: Shop = { 
      ...insertShop, 
      id,
      description: insertShop.description || null,
      notes: insertShop.notes || null,
      locationId: insertShop.locationId || null,
      keeper: insertShop.keeper || null
    };
    this.shops.set(id, shop);
    return shop;
  }

  async updateShop(id: number, update: Partial<Shop>): Promise<Shop | undefined> {
    const shop = this.shops.get(id);
    if (!shop) return undefined;
    
    const updated = { ...shop, ...update };
    this.shops.set(id, updated);
    return updated;
  }

  async deleteShop(id: number): Promise<boolean> {
    return this.shops.delete(id);
  }

  // Combat Encounters
  async getCombatEncounters(campaignId: number): Promise<CombatEncounter[]> {
    return Array.from(this.combatEncounters.values()).filter(encounter => encounter.campaignId === campaignId);
  }

  async getActiveCombatEncounter(campaignId: number): Promise<CombatEncounter | undefined> {
    return Array.from(this.combatEncounters.values()).find(encounter => 
      encounter.campaignId === campaignId && encounter.isActive
    );
  }

  async getCombatEncounter(id: number): Promise<CombatEncounter | undefined> {
    return this.combatEncounters.get(id);
  }

  async createCombatEncounter(insertEncounter: InsertCombatEncounter): Promise<CombatEncounter> {
    const id = this.getNextId();
    const encounter: CombatEncounter = { 
      ...insertEncounter, 
      id,
      name: insertEncounter.name || null,
      isActive: insertEncounter.isActive || null,
      round: insertEncounter.round || null,
      currentTurn: insertEncounter.currentTurn || null,
      conditions: insertEncounter.conditions || null
    };
    this.combatEncounters.set(id, encounter);
    return encounter;
  }

  async updateCombatEncounter(id: number, update: Partial<CombatEncounter>): Promise<CombatEncounter | undefined> {
    const encounter = this.combatEncounters.get(id);
    if (!encounter) return undefined;
    
    const updated = { ...encounter, ...update };
    this.combatEncounters.set(id, updated);
    return updated;
  }

  async deleteCombatEncounter(id: number): Promise<boolean> {
    return this.combatEncounters.delete(id);
  }

  // Notes
  async getNotes(campaignId: number, type?: string): Promise<Note[]> {
    const campaignNotes = Array.from(this.notes.values()).filter(note => note.campaignId === campaignId);
    if (type) {
      return campaignNotes.filter(note => note.type === type);
    }
    return campaignNotes;
  }

  async getNote(id: number): Promise<Note | undefined> {
    return this.notes.get(id);
  }

  async createNote(insertNote: InsertNote): Promise<Note> {
    const id = this.getNextId();
    const now = new Date();
    const note: Note = { 
      ...insertNote, 
      id,
      tags: insertNote.tags || null,
      createdAt: now, 
      updatedAt: now 
    };
    this.notes.set(id, note);
    return note;
  }

  async updateNote(id: number, update: Partial<Note>): Promise<Note | undefined> {
    const note = this.notes.get(id);
    if (!note) return undefined;
    
    const updated = { ...note, ...update, updatedAt: new Date() };
    this.notes.set(id, updated);
    return updated;
  }

  async deleteNote(id: number): Promise<boolean> {
    return this.notes.delete(id);
  }

  // Server Sessions
  async getServerSession(campaignId: number): Promise<ServerSession | undefined> {
    return Array.from(this.serverSessions.values()).find(session => session.campaignId === campaignId);
  }

  async createServerSession(insertSession: InsertServerSession): Promise<ServerSession> {
    const id = this.getNextId();
    const session: ServerSession = { 
      ...insertSession, 
      id,
      isActive: insertSession.isActive || null,
      playerCount: insertSession.playerCount || null,
      maxPlayers: insertSession.maxPlayers || null,
      createdAt: new Date() 
    };
    this.serverSessions.set(id, session);
    return session;
  }

  async updateServerSession(id: number, update: Partial<ServerSession>): Promise<ServerSession | undefined> {
    const session = this.serverSessions.get(id);
    if (!session) return undefined;
    
    const updated = { ...session, ...update };
    this.serverSessions.set(id, updated);
    return updated;
  }

  async deleteServerSession(id: number): Promise<boolean> {
    return this.serverSessions.delete(id);
  }
}

export const storage = new DatabaseStorage();
