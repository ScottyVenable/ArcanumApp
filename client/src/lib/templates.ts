// JSON template generation utilities for D&D 5e content

import type { 
  InsertMonster, 
  InsertSpell, 
  InsertLocation, 
  InsertNpc, 
  InsertShop 
} from "@shared/schema";

export interface Template {
  type: string;
  name: string;
  description: string;
  example: any;
}

export const MONSTER_TEMPLATE: Template = {
  type: "monster",
  name: "Monster Template",
  description: "Template for creating custom D&D 5e monsters",
  example: {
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
    traits: [
      {
        name: "Special Ability",
        description: "This monster has a special ability that does something interesting."
      }
    ],
    isCustom: true,
    campaignId: null
  } as InsertMonster
};

export const SPELL_TEMPLATE: Template = {
  type: "spell",
  name: "Spell Template", 
  description: "Template for creating custom D&D 5e spells",
  example: {
    type: "spell",
    name: "Example Spell",
    level: 1,
    school: "Evocation",
    castingTime: "1 action",
    range: "60 feet",
    components: "V, S",
    duration: "Instantaneous",
    description: "You hurl a mote of fire at a creature or object within range. Make a ranged spell attack against the target. On a hit, the target takes 1d10 fire damage.",
    higherLevel: "When you cast this spell using a spell slot of 2nd level or higher, the damage increases by 1d10 for each slot level above 1st.",
    classes: ["Wizard", "Sorcerer"],
    isCustom: true,
    campaignId: null
  } as InsertSpell
};

export const LOCATION_TEMPLATE: Template = {
  type: "location",
  name: "Location Template",
  description: "Template for creating campaign locations",
  example: {
    type: "location",
    name: "Example Location",
    type: "city",
    description: "A bustling trade city at the crossroads of major merchant routes. The city is known for its grand marketplace and diverse population.",
    notes: "Important events and secrets about this location. The mayor has been acting strangely lately...",
    npcs: [
      {
        name: "Mayor Aldrich",
        role: "City Leader",
        description: "An older human with suspicious behavior"
      }
    ],
    shops: [
      {
        name: "The Golden Goblet",
        type: "tavern",
        description: "Popular meeting place for merchants and travelers"
      }
    ],
    encounters: [
      {
        name: "Street Thugs",
        description: "Random encounter with 2-4 bandits in the alleyways",
        cr: "1/4"
      }
    ],
    campaignId: 1
  } as InsertLocation
};

export const NPC_TEMPLATE: Template = {
  type: "npc",
  name: "NPC Template",
  description: "Template for creating non-player characters",
  example: {
    type: "npc",
    name: "Example NPC",
    race: "Human",
    occupation: "Merchant",
    description: "A friendly trader with connections throughout the region. Always looking for a good deal and has a wealth of information about local happenings.",
    personality: "Cheerful and always looking for a good deal. Has a habit of stroking his beard when thinking.",
    stats: {
      str: 10,
      dex: 12,
      con: 11,
      int: 14,
      wis: 13,
      cha: 16
    },
    notes: "Has information about recent bandit activity on the trade routes. Owes a favor to the party's rogue.",
    locationId: null,
    campaignId: 1
  } as InsertNpc
};

export const SHOP_TEMPLATE: Template = {
  type: "shop",
  name: "Shop Template",
  description: "Template for creating shops and vendors",
  example: {
    type: "shop",
    name: "Example Shop",
    type: "general",
    description: "A well-stocked general goods store that caters to adventurers and locals alike. The shelves are packed with useful supplies.",
    keeper: "Merchant Bob",
    inventory: [
      {
        name: "Rope, hempen (50 feet)",
        price: "2 gp",
        quantity: 10,
        description: "Standard hemp rope, useful for climbing and securing items"
      },
      {
        name: "Rations (1 day)",
        price: "2 sp", 
        quantity: 50,
        description: "Trail rations that keep well during travel"
      },
      {
        name: "Torch",
        price: "1 cp",
        quantity: 25,
        description: "Provides bright light in a 20-foot radius"
      },
      {
        name: "Bedroll",
        price: "5 sp",
        quantity: 8,
        description: "Comfortable sleeping gear for outdoor rest"
      }
    ],
    notes: "Offers a 10% discount to regular customers. The keeper knows about a secret entrance to the old ruins.",
    locationId: null,
    campaignId: 1
  } as InsertShop
};

export const ALL_TEMPLATES: Template[] = [
  MONSTER_TEMPLATE,
  SPELL_TEMPLATE, 
  LOCATION_TEMPLATE,
  NPC_TEMPLATE,
  SHOP_TEMPLATE
];

export const getTemplate = (type: string): Template | undefined => {
  return ALL_TEMPLATES.find(template => template.type === type);
};

export const generateTemplateJSON = (type: string): string => {
  const template = getTemplate(type);
  if (!template) {
    throw new Error(`Unknown template type: ${type}`);
  }
  return JSON.stringify(template.example, null, 2);
};

export const validateJSONStructure = (jsonData: any, expectedType: string): boolean => {
  if (!jsonData || typeof jsonData !== 'object') {
    return false;
  }

  if (jsonData.type !== expectedType) {
    return false;
  }

  switch (expectedType) {
    case 'monster':
      return !!(jsonData.name && jsonData.cr && jsonData.ac && jsonData.hp && jsonData.stats);
    case 'spell':
      return !!(jsonData.name && typeof jsonData.level === 'number' && jsonData.school && jsonData.description);
    case 'location':
      return !!(jsonData.name && jsonData.type && jsonData.campaignId);
    case 'npc':
      return !!(jsonData.name && jsonData.campaignId);
    case 'shop':
      return !!(jsonData.name && jsonData.type && jsonData.inventory && jsonData.campaignId);
    default:
      return false;
  }
};

export const getValidationErrors = (jsonData: any, expectedType: string): string[] => {
  const errors: string[] = [];

  if (!jsonData || typeof jsonData !== 'object') {
    errors.push('Invalid JSON structure');
    return errors;
  }

  if (!jsonData.type) {
    errors.push('Missing required field: type');
  } else if (jsonData.type !== expectedType) {
    errors.push(`Expected type "${expectedType}", got "${jsonData.type}"`);
  }

  if (!jsonData.name) {
    errors.push('Missing required field: name');
  }

  switch (expectedType) {
    case 'monster':
      if (!jsonData.cr) errors.push('Missing required field: cr');
      if (!jsonData.ac) errors.push('Missing required field: ac');
      if (!jsonData.hp) errors.push('Missing required field: hp');
      if (!jsonData.stats) errors.push('Missing required field: stats');
      break;
    case 'spell':
      if (typeof jsonData.level !== 'number') errors.push('Missing or invalid field: level (must be number)');
      if (!jsonData.school) errors.push('Missing required field: school');
      if (!jsonData.description) errors.push('Missing required field: description');
      break;
    case 'location':
      if (!jsonData.type) errors.push('Missing required field: type');
      if (!jsonData.campaignId) errors.push('Missing required field: campaignId');
      break;
    case 'npc':
      if (!jsonData.campaignId) errors.push('Missing required field: campaignId');
      break;
    case 'shop':
      if (!jsonData.type) errors.push('Missing required field: type');
      if (!jsonData.inventory) errors.push('Missing required field: inventory');
      if (!jsonData.campaignId) errors.push('Missing required field: campaignId');
      break;
  }

  return errors;
};

export const downloadTemplate = (type: string, filename?: string) => {
  try {
    const json = generateTemplateJSON(type);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `${type}-template.json`;
    document.body.appendChild(link);
    link.click();
    
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Failed to download template:', error);
    throw error;
  }
};

export const downloadAllTemplates = () => {
  ALL_TEMPLATES.forEach((template, index) => {
    setTimeout(() => {
      downloadTemplate(template.type);
    }, index * 100); // Stagger downloads to avoid browser blocking
  });
};
