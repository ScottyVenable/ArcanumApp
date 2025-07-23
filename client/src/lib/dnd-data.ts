// D&D 5e official data and utilities

export const ABILITY_SCORES = {
  STR: 'Strength',
  DEX: 'Dexterity', 
  CON: 'Constitution',
  INT: 'Intelligence',
  WIS: 'Wisdom',
  CHA: 'Charisma',
} as const;

export const SKILLS = [
  'Acrobatics', 'Animal Handling', 'Arcana', 'Athletics', 'Deception',
  'History', 'Insight', 'Intimidation', 'Investigation', 'Medicine',
  'Nature', 'Perception', 'Performance', 'Persuasion', 'Religion',
  'Sleight of Hand', 'Stealth', 'Survival'
] as const;

export const CONDITIONS = [
  'Blinded', 'Charmed', 'Deafened', 'Frightened', 'Grappled',
  'Incapacitated', 'Invisible', 'Paralyzed', 'Petrified', 'Poisoned',
  'Prone', 'Restrained', 'Stunned', 'Unconscious'
] as const;

export const DAMAGE_TYPES = [
  'Acid', 'Bludgeoning', 'Cold', 'Fire', 'Force', 'Lightning',
  'Necrotic', 'Piercing', 'Poison', 'Psychic', 'Radiant', 'Slashing', 'Thunder'
] as const;

export const SPELL_SCHOOLS = [
  'Abjuration', 'Conjuration', 'Divination', 'Enchantment',
  'Evocation', 'Illusion', 'Necromancy', 'Transmutation'
] as const;

export const CHARACTER_CLASSES = [
  'Artificer', 'Barbarian', 'Bard', 'Cleric', 'Druid', 'Fighter',
  'Monk', 'Paladin', 'Ranger', 'Rogue', 'Sorcerer', 'Warlock', 'Wizard'
] as const;

export const RACES = [
  'Dragonborn', 'Dwarf', 'Elf', 'Gnome', 'Half-Elf', 'Half-Orc',
  'Halfling', 'Human', 'Tiefling'
] as const;

export const CREATURE_SIZES = [
  'Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan'
] as const;

export const CREATURE_TYPES = [
  'Aberration', 'Beast', 'Celestial', 'Construct', 'Dragon', 'Elemental',
  'Fey', 'Fiend', 'Giant', 'Humanoid', 'Monstrosity', 'Ooze',
  'Plant', 'Undead'
] as const;

export const ALIGNMENTS = [
  'Lawful Good', 'Neutral Good', 'Chaotic Good',
  'Lawful Neutral', 'True Neutral', 'Chaotic Neutral',
  'Lawful Evil', 'Neutral Evil', 'Chaotic Evil'
] as const;

export const LANGUAGES = [
  'Common', 'Dwarvish', 'Elvish', 'Giant', 'Gnomish', 'Goblin',
  'Halfling', 'Orc', 'Abyssal', 'Celestial', 'Draconic', 'Deep Speech',
  'Infernal', 'Primordial', 'Sylvan', 'Undercommon'
] as const;

// Challenge Rating utilities
export const CR_VALUES = [
  '0', '1/8', '1/4', '1/2', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
  '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23',
  '24', '25', '26', '27', '28', '29', '30'
] as const;

export const CR_XP_VALUES: Record<string, number> = {
  '0': 0,
  '1/8': 25,
  '1/4': 50,
  '1/2': 100,
  '1': 200,
  '2': 450,
  '3': 700,
  '4': 1100,
  '5': 1800,
  '6': 2300,
  '7': 2900,
  '8': 3900,
  '9': 5000,
  '10': 5900,
  '11': 7200,
  '12': 8400,
  '13': 10000,
  '14': 11500,
  '15': 13000,
  '16': 15000,
  '17': 18000,
  '18': 20000,
  '19': 22000,
  '20': 25000,
  '21': 33000,
  '22': 41000,
  '23': 50000,
  '24': 62000,
  '25': 75000,
  '26': 90000,
  '27': 105000,
  '28': 120000,
  '29': 135000,
  '30': 155000,
};

// Utility functions
export const getAbilityModifier = (score: number): number => {
  return Math.floor((score - 10) / 2);
};

export const getProficiencyBonus = (level: number): number => {
  return Math.ceil(level / 4) + 1;
};

export const formatModifier = (modifier: number): string => {
  return modifier >= 0 ? `+${modifier}` : `${modifier}`;
};

export const getCRXP = (cr: string): number => {
  return CR_XP_VALUES[cr] || 0;
};

export const parseCR = (cr: string): number => {
  if (cr.includes('/')) {
    const [num, den] = cr.split('/').map(Number);
    return num / den;
  }
  return parseInt(cr) || 0;
};

export const sortByCR = (crA: string, crB: string): number => {
  return parseCR(crA) - parseCR(crB);
};

// Dice rolling utilities
export const rollDice = (sides: number, count: number = 1): number[] => {
  const results = [];
  for (let i = 0; i < count; i++) {
    results.push(Math.floor(Math.random() * sides) + 1);
  }
  return results;
};

export const rollD20 = (): number => rollDice(20)[0];

export const rollWithAdvantage = (): number => {
  const rolls = rollDice(20, 2);
  return Math.max(...rolls);
};

export const rollWithDisadvantage = (): number => {
  const rolls = rollDice(20, 2);
  return Math.min(...rolls);
};

// Spell level utilities
export const getSpellLevelName = (level: number): string => {
  if (level === 0) return "Cantrip";
  const suffix = level === 1 ? "st" : level === 2 ? "nd" : level === 3 ? "rd" : "th";
  return `${level}${suffix} level`;
};

export const getSpellSlots = (level: number, className: string): number[] => {
  // Simplified spell slot calculation - would need full class data for accuracy
  const slots = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; // 0-9th level
  
  if (level >= 1) slots[1] = 2;
  if (level >= 2) slots[1] = 3;
  if (level >= 3) { slots[1] = 4; slots[2] = 2; }
  if (level >= 4) { slots[2] = 3; }
  if (level >= 5) { slots[1] = 4; slots[2] = 3; slots[3] = 2; }
  
  return slots;
};

// Location and environment utilities
export const LOCATION_TYPES = [
  'City', 'Town', 'Village', 'Dungeon', 'Cave', 'Forest', 'Mountain',
  'Desert', 'Swamp', 'Ruins', 'Castle', 'Temple', 'Tavern', 'Shop',
  'Wilderness', 'Coast', 'Underground', 'Plane'
] as const;

export const SHOP_TYPES = [
  'General Store', 'Blacksmith', 'Armorer', 'Weapon Shop', 'Magic Shop',
  'Apothecary', 'Tavern', 'Inn', 'Stable', 'Library', 'Temple',
  'Jeweler', 'Clothier', 'Market Stall'
] as const;

export const NPC_OCCUPATIONS = [
  'Merchant', 'Guard', 'Noble', 'Commoner', 'Artisan', 'Scholar',
  'Priest', 'Soldier', 'Farmer', 'Innkeeper', 'Blacksmith', 'Mage',
  'Thief', 'Bard', 'Hunter', 'Sailor', 'Diplomat', 'Spy'
] as const;
