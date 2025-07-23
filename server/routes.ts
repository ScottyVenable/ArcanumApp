import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer, { type FileFilterCallback } from "multer";
import { z } from "zod";
import {
  insertCampaignSchema, insertMonsterSchema, insertSpellSchema,
  insertCharacterSchema, insertLocationSchema, insertNpcSchema,
  insertShopSchema, insertCombatEncounterSchema, insertNoteSchema,
  insertServerSessionSchema, insertCampaignMemberSchema, insertUserSchema
} from "@shared/schema";

const upload = multer({ 
  storage: multer.memoryStorage(),
  fileFilter: (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if (file.mimetype === 'application/json') {
      cb(null, true);
    } else {
      cb(new Error('Only JSON files are allowed'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      // For now, return undefined for unauthenticated users
      res.json(null);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Legacy auth routes - keeping for backwards compatibility
  app.post("/api/register", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByUsername(validatedData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }
      const user = await storage.createUser(validatedData);
      const { password, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid user data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  app.post("/api/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }
      
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Failed to login" });
    }
  });

  // Campaign Members
  app.get("/api/campaigns/:id/members", async (req, res) => {
    try {
      const campaignId = parseInt(req.params.id);
      const members = await storage.getCampaignMembers(campaignId);
      res.json(members);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch campaign members" });
    }
  });

  app.post("/api/campaigns/:id/members", async (req, res) => {
    try {
      const campaignId = parseInt(req.params.id);
      const validatedData = insertCampaignMemberSchema.parse({
        ...req.body,
        campaignId
      });
      const member = await storage.addCampaignMember(validatedData);
      res.status(201).json(member);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid member data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to add campaign member" });
    }
  });

  app.delete("/api/campaigns/:id/members/:userId", async (req, res) => {
    try {
      const campaignId = parseInt(req.params.id);
      const userId = parseInt(req.params.userId);
      const success = await storage.removeCampaignMember(campaignId, userId);
      if (!success) {
        return res.status(404).json({ message: "Campaign member not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to remove campaign member" });
    }
  });

  app.get("/api/user/:userId/role/:campaignId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const campaignId = parseInt(req.params.campaignId);
      const role = await storage.getUserRole(userId, campaignId);
      res.json({ role: role || "player" });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user role" });
    }
  });

  // Campaigns
  app.get("/api/campaigns", async (req, res) => {
    try {
      const dmId = parseInt(req.query.dmId as string);
      if (!dmId) {
        return res.status(400).json({ message: "DM ID is required" });
      }
      const campaigns = await storage.getCampaigns(dmId);
      res.json(campaigns);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  app.post("/api/campaigns", async (req, res) => {
    try {
      const validatedData = insertCampaignSchema.parse(req.body);
      const campaign = await storage.createCampaign(validatedData);
      res.status(201).json(campaign);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid campaign data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create campaign" });
    }
  });

  // Monsters
  app.get("/api/monsters", async (req, res) => {
    try {
      const campaignId = req.query.campaignId ? parseInt(req.query.campaignId as string) : undefined;
      const monsters = await storage.getMonsters(campaignId);
      res.json(monsters);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch monsters" });
    }
  });

  app.post("/api/monsters", async (req, res) => {
    try {
      const validatedData = insertMonsterSchema.parse(req.body);
      const monster = await storage.createMonster(validatedData);
      res.status(201).json(monster);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid monster data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create monster" });
    }
  });

  app.patch("/api/monsters/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const monster = await storage.updateMonster(id, req.body);
      if (!monster) {
        return res.status(404).json({ message: "Monster not found" });
      }
      res.json(monster);
    } catch (error) {
      res.status(500).json({ message: "Failed to update monster" });
    }
  });

  app.delete("/api/monsters/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteMonster(id);
      if (!deleted) {
        return res.status(404).json({ message: "Monster not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete monster" });
    }
  });

  // Spells
  app.get("/api/spells", async (req, res) => {
    try {
      const campaignId = req.query.campaignId ? parseInt(req.query.campaignId as string) : undefined;
      const spells = await storage.getSpells(campaignId);
      res.json(spells);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch spells" });
    }
  });

  app.post("/api/spells", async (req, res) => {
    try {
      const validatedData = insertSpellSchema.parse(req.body);
      const spell = await storage.createSpell(validatedData);
      res.status(201).json(spell);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid spell data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create spell" });
    }
  });

  // Characters
  app.get("/api/characters", async (req, res) => {
    try {
      const campaignId = parseInt(req.query.campaignId as string);
      if (!campaignId) {
        return res.status(400).json({ message: "Campaign ID is required" });
      }
      const characters = await storage.getCharacters(campaignId);
      res.json(characters);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch characters" });
    }
  });

  app.post("/api/characters", async (req, res) => {
    try {
      const validatedData = insertCharacterSchema.parse(req.body);
      const character = await storage.createCharacter(validatedData);
      res.status(201).json(character);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid character data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create character" });
    }
  });

  app.patch("/api/characters/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const character = await storage.updateCharacter(id, req.body);
      if (!character) {
        return res.status(404).json({ message: "Character not found" });
      }
      res.json(character);
    } catch (error) {
      res.status(500).json({ message: "Failed to update character" });
    }
  });

  // Locations
  app.get("/api/locations", async (req, res) => {
    try {
      const campaignId = parseInt(req.query.campaignId as string);
      if (!campaignId) {
        return res.status(400).json({ message: "Campaign ID is required" });
      }
      const locations = await storage.getLocations(campaignId);
      res.json(locations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch locations" });
    }
  });

  app.post("/api/locations", async (req, res) => {
    try {
      const validatedData = insertLocationSchema.parse(req.body);
      const location = await storage.createLocation(validatedData);
      res.status(201).json(location);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid location data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create location" });
    }
  });

  // NPCs
  app.get("/api/npcs", async (req, res) => {
    try {
      const campaignId = parseInt(req.query.campaignId as string);
      if (!campaignId) {
        return res.status(400).json({ message: "Campaign ID is required" });
      }
      const npcs = await storage.getNpcs(campaignId);
      res.json(npcs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch NPCs" });
    }
  });

  app.post("/api/npcs", async (req, res) => {
    try {
      const validatedData = insertNpcSchema.parse(req.body);
      const npc = await storage.createNpc(validatedData);
      res.status(201).json(npc);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid NPC data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create NPC" });
    }
  });

  // Shops
  app.get("/api/shops", async (req, res) => {
    try {
      const campaignId = parseInt(req.query.campaignId as string);
      if (!campaignId) {
        return res.status(400).json({ message: "Campaign ID is required" });
      }
      const shops = await storage.getShops(campaignId);
      res.json(shops);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch shops" });
    }
  });

  app.post("/api/shops", async (req, res) => {
    try {
      const validatedData = insertShopSchema.parse(req.body);
      const shop = await storage.createShop(validatedData);
      res.status(201).json(shop);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid shop data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create shop" });
    }
  });

  // Combat Encounters
  app.get("/api/combat-encounters", async (req, res) => {
    try {
      const campaignId = parseInt(req.query.campaignId as string);
      if (!campaignId) {
        return res.status(400).json({ message: "Campaign ID is required" });
      }
      const encounters = await storage.getCombatEncounters(campaignId);
      res.json(encounters);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch combat encounters" });
    }
  });

  app.get("/api/combat-encounters/active", async (req, res) => {
    try {
      const campaignId = parseInt(req.query.campaignId as string);
      if (!campaignId) {
        return res.status(400).json({ message: "Campaign ID is required" });
      }
      const encounter = await storage.getActiveCombatEncounter(campaignId);
      res.json(encounter || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch active combat encounter" });
    }
  });

  app.post("/api/combat-encounters", async (req, res) => {
    try {
      const validatedData = insertCombatEncounterSchema.parse(req.body);
      const encounter = await storage.createCombatEncounter(validatedData);
      res.status(201).json(encounter);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid encounter data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create combat encounter" });
    }
  });

  app.patch("/api/combat-encounters/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const encounter = await storage.updateCombatEncounter(id, req.body);
      if (!encounter) {
        return res.status(404).json({ message: "Combat encounter not found" });
      }
      res.json(encounter);
    } catch (error) {
      res.status(500).json({ message: "Failed to update combat encounter" });
    }
  });

  // Notes
  app.get("/api/notes", async (req, res) => {
    try {
      const campaignId = parseInt(req.query.campaignId as string);
      const type = req.query.type as string;
      if (!campaignId) {
        return res.status(400).json({ message: "Campaign ID is required" });
      }
      const notes = await storage.getNotes(campaignId, type);
      res.json(notes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notes" });
    }
  });

  app.post("/api/notes", async (req, res) => {
    try {
      const validatedData = insertNoteSchema.parse(req.body);
      const note = await storage.createNote(validatedData);
      res.status(201).json(note);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid note data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create note" });
    }
  });

  app.patch("/api/notes/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const note = await storage.updateNote(id, req.body);
      if (!note) {
        return res.status(404).json({ message: "Note not found" });
      }
      res.json(note);
    } catch (error) {
      res.status(500).json({ message: "Failed to update note" });
    }
  });

  // Server Sessions
  app.get("/api/server-session", async (req, res) => {
    try {
      const campaignId = parseInt(req.query.campaignId as string);
      if (!campaignId) {
        return res.status(400).json({ message: "Campaign ID is required" });
      }
      const session = await storage.getServerSession(campaignId);
      res.json(session || null);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch server session" });
    }
  });

  app.post("/api/server-session", async (req, res) => {
    try {
      const validatedData = insertServerSessionSchema.parse(req.body);
      const session = await storage.createServerSession(validatedData);
      res.status(201).json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid server session data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create server session" });
    }
  });

  app.patch("/api/server-session/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const session = await storage.updateServerSession(id, req.body);
      if (!session) {
        return res.status(404).json({ message: "Server session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to update server session" });
    }
  });

  // File Upload and Templates
  app.post("/api/upload", upload.array('files'), async (req, res) => {
    try {
      if (!req.files || !Array.isArray(req.files)) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const results = [];
      for (const file of req.files) {
        try {
          const jsonData = JSON.parse(file.buffer.toString());
          
          // Validate and process based on content type
          if (jsonData.type === "monster") {
            const validatedData = insertMonsterSchema.parse(jsonData);
            const monster = await storage.createMonster(validatedData);
            results.push({ type: "monster", data: monster });
          } else if (jsonData.type === "spell") {
            const validatedData = insertSpellSchema.parse(jsonData);
            const spell = await storage.createSpell(validatedData);
            results.push({ type: "spell", data: spell });
          } else if (jsonData.type === "location") {
            const validatedData = insertLocationSchema.parse(jsonData);
            const location = await storage.createLocation(validatedData);
            results.push({ type: "location", data: location });
          } else if (jsonData.type === "npc") {
            const validatedData = insertNpcSchema.parse(jsonData);
            const npc = await storage.createNpc(validatedData);
            results.push({ type: "npc", data: npc });
          } else if (jsonData.type === "shop") {
            const validatedData = insertShopSchema.parse(jsonData);
            const shop = await storage.createShop(validatedData);
            results.push({ type: "shop", data: shop });
          } else {
            results.push({ type: "error", message: `Unknown content type: ${jsonData.type}`, filename: file.originalname });
          }
        } catch (error) {
          results.push({ 
            type: "error", 
            message: error instanceof Error ? error.message : "Invalid JSON format", 
            filename: file.originalname 
          });
        }
      }

      res.json({ results });
    } catch (error) {
      res.status(500).json({ message: "Failed to process uploaded files" });
    }
  });

  app.get("/api/templates/:type", (req, res) => {
    const { type } = req.params;
    
    const templates: Record<string, any> = {
      monster: {
        type: "monster",
        name: "Example Monster",
        cr: "1",
        ac: 15,
        hp: "15 (2d8+6)",
        speed: "30 ft.",
        stats: {
          str: 16,
          dex: 12,
          con: 16,
          int: 8,
          wis: 12,
          cha: 8
        },
        skills: ["Perception +3"],
        damageResistances: "",
        damageImmunities: "",
        conditionImmunities: "",
        senses: "darkvision 60 ft., passive Perception 13",
        languages: "Common",
        actions: [
          {
            name: "Melee Attack",
            description: "+5 to hit, reach 5 ft., one target. Hit: 7 (1d8 + 3) slashing damage."
          }
        ],
        traits: [],
        isCustom: true,
        campaignId: null
      },
      spell: {
        type: "spell",
        name: "Example Spell",
        level: 1,
        school: "Evocation",
        castingTime: "1 action",
        range: "60 feet",
        components: "V, S",
        duration: "Instantaneous",
        description: "You hurl a mote of fire at a creature or object within range.",
        higherLevel: "When you cast this spell using a spell slot of 2nd level or higher, the damage increases by 1d6 for each slot level above 1st.",
        classes: ["Wizard", "Sorcerer"],
        isCustom: true,
        campaignId: null
      },
      location: {
        name: "Example Location",
        type: "city",
        description: "A bustling trade city at the crossroads of major merchant routes.",
        notes: "Important events and secrets about this location.",
        npcs: [],
        shops: [],
        encounters: [],
        campaignId: 1
      },
      npc: {
        type: "npc",
        name: "Example NPC",
        race: "Human",
        occupation: "Merchant",
        description: "A friendly trader with connections throughout the region.",
        personality: "Cheerful and always looking for a good deal.",
        stats: {
          str: 10,
          dex: 12,
          con: 11,
          int: 14,
          wis: 13,
          cha: 16
        },
        notes: "Has information about recent bandit activity.",
        locationId: null,
        campaignId: 1
      },
      shop: {
        name: "Example Shop",
        type: "general",
        description: "A well-stocked general goods store.",
        keeper: "Merchant Bob",
        inventory: [
          {
            name: "Rope, hempen (50 feet)",
            price: "2 gp",
            quantity: 10
          },
          {
            name: "Rations (1 day)",
            price: "2 sp",
            quantity: 50
          }
        ],
        notes: "Offers a 10% discount to regular customers.",
        locationId: null,
        campaignId: 1
      }
    };

    const template = templates[type];
    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }

    res.setHeader('Content-Disposition', `attachment; filename="${type}-template.json"`);
    res.setHeader('Content-Type', 'application/json');
    res.json(template);
  });

  // Search endpoint
  app.get("/api/search", async (req, res) => {
    try {
      const query = (req.query.q as string)?.toLowerCase();
      const campaignId = parseInt(req.query.campaignId as string);
      
      if (!query) {
        return res.json({ results: [] });
      }

      const results = [];

      // Search monsters
      const monsters = await storage.getMonsters(campaignId);
      const matchingMonsters = monsters.filter(monster => 
        monster.name.toLowerCase().includes(query)
      ).map(monster => ({ ...monster, type: 'monster' }));
      results.push(...matchingMonsters);

      // Search spells
      const spells = await storage.getSpells(campaignId);
      const matchingSpells = spells.filter(spell => 
        spell.name.toLowerCase().includes(query)
      ).map(spell => ({ ...spell, type: 'spell' }));
      results.push(...matchingSpells);

      // Search locations
      if (campaignId) {
        const locations = await storage.getLocations(campaignId);
        const matchingLocations = locations.filter(location => 
          location.name.toLowerCase().includes(query)
        ).map(location => ({ ...location, type: 'location' }));
        results.push(...matchingLocations);

        // Search NPCs
        const npcs = await storage.getNpcs(campaignId);
        const matchingNpcs = npcs.filter(npc => 
          npc.name.toLowerCase().includes(query)
        ).map(npc => ({ ...npc, type: 'npc' }));
        results.push(...matchingNpcs);
      }

      res.json({ results: results.slice(0, 20) }); // Limit to 20 results
    } catch (error) {
      res.status(500).json({ message: "Search failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
