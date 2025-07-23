// Content loader utilities
import type { InsertMonster } from '@shared/schema';

// Sample monsters data
const sampleMonsters: InsertMonster[] = [
  {
    name: "Goblin",
    type: "humanoid",
    hp: 7,
    ac: 15,
    speed: "30 ft",
    actions: ["Scimitar", "Shortbow"],
    abilities: {
      strength: 8,
      dexterity: 14,
      constitution: 10,
      intelligence: 10,
      wisdom: 8,
      charisma: 8
    },
    cr: "1/4",
    size: "Small",
    alignment: "neutral evil",
    senses: "darkvision 60 ft",
    languages: "Common, Goblin",
    skills: "Stealth +6",
    proficiencyBonus: "2",
    hitDie: "2d6",
    description: "Goblins are small, black-hearted humanoids that lair in despoiled dungeons and other dismal settings.",
    campaignId: 1
  },
  {
    name: "Ogre", 
    type: "giant",
    hp: 59,
    ac: 11,
    speed: "40 ft",
    actions: ["Greatclub", "Javelin"],
    abilities: {
      strength: 19,
      dexterity: 8,
      constitution: 16,
      intelligence: 5,
      wisdom: 7,
      charisma: 7
    },
    cr: "2",
    size: "Large",
    alignment: "chaotic evil",
    senses: "darkvision 60 ft",
    languages: "Common, Giant",
    proficiencyBonus: "2",
    hitDie: "7d10 + 21",
    description: "Ogres are hulking giants notorious for their quick tempers and dim wits.",
    campaignId: 1
  },
  {
    name: "Young Red Dragon",
    type: "dragon", 
    hp: 178,
    ac: 18,
    speed: "40 ft, climb 40 ft, fly 80 ft",
    actions: ["Multiattack", "Bite", "Claw", "Fire Breath"],
    abilities: {
      strength: 23,
      dexterity: 10,
      constitution: 21,
      intelligence: 14,
      wisdom: 11,
      charisma: 19
    },
    cr: "10",
    size: "Large",
    alignment: "chaotic evil",
    senses: "blindsight 30 ft, darkvision 120 ft",
    languages: "Common, Draconic",
    savingThrows: "Dex +4, Con +9, Wis +4, Cha +8",
    skills: "Perception +8, Stealth +4",
    damageImmunities: "fire",
    proficiencyBonus: "4",
    hitDie: "15d12 + 75",
    spellcasting: "3rd level spellcaster, spell save DC 16",
    description: "Young red dragons are among the most covetous and arrogant of all dragons.",
    campaignId: 1
  }
];

export async function loadSampleContent(campaignId: number): Promise<void> {
  try {
    // Load sample monsters
    for (const monster of sampleMonsters) {
      const monsterData = { ...monster, campaignId };
      const response = await fetch('/api/monsters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(monsterData)
      });
      
      if (!response.ok) {
        console.warn(`Failed to load sample monster: ${monster.name}`);
      }
    }
    
    console.log('Sample content loaded successfully');
  } catch (error) {
    console.error('Failed to load sample content:', error);
  }
}

export function downloadTemplate(type: string, data: any): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json'
  });
  
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${type}-template.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function validateAndImportJSON(
  jsonText: string,
  type: 'monster' | 'npc' | 'spell' | 'location' | 'shop' | 'character' | 'note',
  campaignId: number
): Promise<{ success: boolean; message: string; count?: number }> {
  try {
    const parsed = JSON.parse(jsonText);
    const items = Array.isArray(parsed) ? parsed : [parsed];
    
    let successCount = 0;
    let errors: string[] = [];
    
    for (const item of items) {
      try {
        const itemData = { ...item, campaignId };
        const response = await fetch(`/api/${type}s`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(itemData)
        });
        
        if (response.ok) {
          successCount++;
        } else {
          const error = await response.json();
          errors.push(`${item.name || 'Unknown'}: ${error.message}`);
        }
      } catch (error) {
        errors.push(`${item.name || 'Unknown'}: Invalid data format`);
      }
    }
    
    if (successCount === items.length) {
      return {
        success: true,
        message: `Successfully imported ${successCount} ${type}(s)`,
        count: successCount
      };
    } else {
      return {
        success: false,
        message: `Imported ${successCount}/${items.length} items. Errors: ${errors.join(', ')}`
      };
    }
  } catch (error) {
    return {
      success: false,
      message: 'Invalid JSON format'
    };
  }
}

export async function fetchAndImportJSON(
  url: string,
  type: 'monster' | 'npc' | 'spell' | 'location' | 'shop' | 'character' | 'note',
  campaignId: number
): Promise<{ success: boolean; message: string; count?: number }> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
    }
    
    const jsonText = await response.text();
    return await validateAndImportJSON(jsonText, type, campaignId);
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch URL'
    };
  }
}