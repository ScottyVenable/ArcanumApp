import {
  pgTable,
  text,
  varchar,
  serial,
  integer,
  boolean,
  jsonb,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export const campaigns = pgTable("campaigns", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  dmId: varchar("dm_id").notNull(),
  isActive: boolean("is_active").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const campaignMembers = pgTable("campaign_members", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull(),
  userId: varchar("user_id").notNull(),
  role: text("role").notNull().default("player"), // "dm" or "player"
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const monsters = pgTable("monsters", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  cr: text("cr").notNull(),
  ac: integer("ac").notNull(),
  hp: text("hp").notNull(),
  speed: text("speed").notNull(),
  stats: jsonb("stats").notNull(), // STR, DEX, CON, INT, WIS, CHA
  skills: jsonb("skills"),
  damageResistances: text("damage_resistances"),
  damageImmunities: text("damage_immunities"),
  conditionImmunities: text("condition_immunities"),
  senses: text("senses"),
  languages: text("languages"),
  actions: jsonb("actions"),
  traits: jsonb("traits"),
  isCustom: boolean("is_custom").default(false),
  campaignId: integer("campaign_id"),
});

export const spells = pgTable("spells", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  level: integer("level").notNull(),
  school: text("school").notNull(),
  castingTime: text("casting_time").notNull(),
  range: text("range").notNull(),
  components: text("components").notNull(),
  duration: text("duration").notNull(),
  description: text("description").notNull(),
  higherLevel: text("higher_level"),
  classes: jsonb("classes").notNull(),
  isCustom: boolean("is_custom").default(false),
  campaignId: integer("campaign_id"),
});

export const characters = pgTable("characters", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  playerName: text("player_name"),
  class: text("class").notNull(),
  level: integer("level").notNull(),
  race: text("race").notNull(),
  ac: integer("ac").notNull(),
  maxHp: integer("max_hp").notNull(),
  currentHp: integer("current_hp").notNull(),
  stats: jsonb("stats").notNull(),
  skills: jsonb("skills"),
  features: jsonb("features"),
  equipment: jsonb("equipment"),
  spells: jsonb("spells"),
  campaignId: integer("campaign_id"),
  userId: integer("user_id"),
});

export const locations = pgTable("locations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // city, dungeon, wilderness, etc.
  description: text("description"),
  notes: text("notes"),
  npcs: jsonb("npcs"),
  shops: jsonb("shops"),
  encounters: jsonb("encounters"),
  campaignId: integer("campaign_id").notNull(),
});

export const npcs = pgTable("npcs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  race: text("race"),
  occupation: text("occupation"),
  description: text("description"),
  personality: text("personality"),
  stats: jsonb("stats"),
  notes: text("notes"),
  locationId: integer("location_id"),
  campaignId: integer("campaign_id").notNull(),
});

export const shops = pgTable("shops", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // general, weapons, armor, magic, etc.
  description: text("description"),
  keeper: text("keeper"),
  inventory: jsonb("inventory").notNull(),
  notes: text("notes"),
  locationId: integer("location_id"),
  campaignId: integer("campaign_id").notNull(),
});

export const combatEncounters = pgTable("combat_encounters", {
  id: serial("id").primaryKey(),
  name: text("name"),
  round: integer("round").default(1),
  currentTurn: integer("current_turn").default(0),
  isActive: boolean("is_active").default(false),
  participants: jsonb("participants").notNull(),
  conditions: jsonb("conditions"),
  campaignId: integer("campaign_id").notNull(),
});

export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  type: text("type").notNull(), // session, general, plot, npc, location
  tags: jsonb("tags"),
  campaignId: integer("campaign_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const serverSessions = pgTable("server_sessions", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull(),
  isActive: boolean("is_active").default(false),
  playerCount: integer("player_count").default(0),
  maxPlayers: integer("max_players").default(6),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertCampaignSchema = createInsertSchema(campaigns).omit({ id: true, createdAt: true });
export const insertCampaignMemberSchema = createInsertSchema(campaignMembers).omit({ id: true, joinedAt: true });
export const insertMonsterSchema = createInsertSchema(monsters).omit({ id: true });
export const insertSpellSchema = createInsertSchema(spells).omit({ id: true });
export const insertCharacterSchema = createInsertSchema(characters).omit({ id: true });
export const insertLocationSchema = createInsertSchema(locations).omit({ id: true });
export const insertNpcSchema = createInsertSchema(npcs).omit({ id: true });
export const insertShopSchema = createInsertSchema(shops).omit({ id: true });
export const insertCombatEncounterSchema = createInsertSchema(combatEncounters).omit({ id: true });
export const insertNoteSchema = createInsertSchema(notes).omit({ id: true, createdAt: true, updatedAt: true });
export const insertServerSessionSchema = createInsertSchema(serverSessions).omit({ id: true, createdAt: true });
export const insertUserSchema = createInsertSchema(users).pick({ username: true, password: true, role: true });

// Types
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;
export type InsertCampaignMember = z.infer<typeof insertCampaignMemberSchema>;
export type InsertMonster = z.infer<typeof insertMonsterSchema>;
export type InsertSpell = z.infer<typeof insertSpellSchema>;
export type InsertCharacter = z.infer<typeof insertCharacterSchema>;
export type InsertLocation = z.infer<typeof insertLocationSchema>;
export type InsertNpc = z.infer<typeof insertNpcSchema>;
export type InsertShop = z.infer<typeof insertShopSchema>;
export type InsertCombatEncounter = z.infer<typeof insertCombatEncounterSchema>;
export type InsertNote = z.infer<typeof insertNoteSchema>;
export type InsertServerSession = z.infer<typeof insertServerSessionSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type User = typeof users.$inferSelect;
export type Campaign = typeof campaigns.$inferSelect;
export type CampaignMember = typeof campaignMembers.$inferSelect;
export type Monster = typeof monsters.$inferSelect;
export type Spell = typeof spells.$inferSelect;
export type Character = typeof characters.$inferSelect;
export type Location = typeof locations.$inferSelect;
export type Npc = typeof npcs.$inferSelect;
export type Shop = typeof shops.$inferSelect;
export type CombatEncounter = typeof combatEncounters.$inferSelect;
export type Note = typeof notes.$inferSelect;
export type ServerSession = typeof serverSessions.$inferSelect;
