export const templates = {
  monster: {
    name: "Example Monster",
    type: "beast",
    hp: 10,
    ac: 12,
    speed: "30 ft",
    actions: ["Claw", "Bite"],
    abilities: {
      strength: 10,
      dexterity: 12,
      constitution: 11,
      intelligence: 3,
      wisdom: 10,
      charisma: 5
    },
    cr: "1/4",
    size: "Medium",
    alignment: "unaligned",
    senses: "passive Perception 10",
    languages: "—",
    proficiencyBonus: 2,
    hitDie: "2d8 + 2",
    description: "A basic creature template for customization."
  },

  npc: {
    name: "Example NPC",
    race: "Human",
    class: "Commoner",
    level: 1,
    hp: 4,
    ac: 10,
    abilities: {
      strength: 10,
      dexterity: 10,
      constitution: 10,
      intelligence: 10,
      wisdom: 10,
      charisma: 10
    },
    background: "Folk Hero",
    personality: "Friendly and helpful",
    ideals: "Justice and fairness",
    bonds: "Protects their hometown",
    flaws: "Trusts too easily",
    equipment: ["Simple clothes", "Belt pouch with 2 gp"],
    description: "A basic NPC template for customization."
  },

  spell: {
    name: "Example Spell",
    level: 1,
    school: "evocation",
    castingTime: "1 action",
    range: "60 feet",
    components: "V, S",
    duration: "Instantaneous",
    classes: ["wizard", "sorcerer"],
    description: "A basic spell template. Replace with actual spell effects and mechanics.",
    damage: "1d4 + spellcasting ability modifier",
    savingThrow: "Dexterity",
    ritual: false,
    concentration: false
  },

  location: {
    name: "Example Location",
    type: "settlement",
    size: "village",
    population: 200,
    government: "Council of Elders",
    description: "A small, peaceful village surrounded by farmland.",
    notable_locations: ["The Old Mill", "Village Square", "Blacksmith Shop"],
    npcs: [],
    shops: [],
    encounters: [],
    climate: "temperate",
    terrain: "plains"
  },

  shop: {
    name: "Example Shop",
    type: "general store",
    owner: "Merchant Name",
    description: "A well-stocked general store selling everyday items.",
    inventory: [
      {
        item: "Rope (50 feet)",
        price: "2 gp",
        quantity: 10
      },
      {
        item: "Torch",
        price: "1 cp",
        quantity: 50
      }
    ],
    services: ["Repairs", "Special orders"],
    reputation: "trusted",
    location: "town square"
  },

  character: {
    name: "Example Character",
    race: "Human",
    class: "Fighter",
    level: 1,
    hp: 12,
    maxHp: 12,
    ac: 16,
    abilities: {
      strength: 15,
      dexterity: 13,
      constitution: 14,
      intelligence: 12,
      wisdom: 10,
      charisma: 8
    },
    savingThrows: {
      strength: 4,
      constitution: 4
    },
    skills: {
      athletics: 4,
      intimidation: 1
    },
    equipment: [
      "Chain mail",
      "Shield",
      "Longsword",
      "Light crossbow",
      "Explorer's pack"
    ],
    background: "Soldier",
    proficiencyBonus: 2,
    hitDie: "1d10"
  },

  note: {
    title: "Example Note",
    content: "This is a sample note entry. Use this space to record important campaign information, session summaries, or plot hooks.",
    type: "general",
    tags: ["campaign", "important"],
    date: new Date().toISOString(),
    isPrivate: false
  }
};