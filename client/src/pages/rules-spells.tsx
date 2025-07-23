import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Search, Plus, Book, Sparkles, Filter } from "lucide-react";
import type { Spell } from "@shared/schema";

const SPELL_SCHOOLS = [
  "Abjuration", "Conjuration", "Divination", "Enchantment",
  "Evocation", "Illusion", "Necromancy", "Transmutation"
];

const SPELL_LEVELS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const SPELL_CLASSES = [
  "Bard", "Cleric", "Druid", "Paladin", "Ranger", 
  "Sorcerer", "Warlock", "Wizard", "Artificer"
];

export default function RulesSpells() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedSchool, setSelectedSchool] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [currentCampaignId] = useState(1);

  const { data: spells = [], isLoading } = useQuery<Spell[]>({
    queryKey: ["/api/spells", { campaignId: currentCampaignId }],
  });

  const filteredSpells = spells.filter(spell => {
    const matchesSearch = spell.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         spell.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLevel = !selectedLevel || spell.level.toString() === selectedLevel;
    const matchesSchool = !selectedSchool || spell.school === selectedSchool;
    const matchesClass = !selectedClass || 
                        (Array.isArray(spell.classes) && spell.classes.includes(selectedClass));
    
    return matchesSearch && matchesLevel && matchesSchool && matchesClass;
  });

  const getSchoolColor = (school: string) => {
    const colors: Record<string, string> = {
      'Abjuration': 'bg-blue-100 text-blue-800',
      'Conjuration': 'bg-purple-100 text-purple-800',
      'Divination': 'bg-yellow-100 text-yellow-800',
      'Enchantment': 'bg-pink-100 text-pink-800',
      'Evocation': 'bg-red-100 text-red-800',
      'Illusion': 'bg-indigo-100 text-indigo-800',
      'Necromancy': 'bg-gray-100 text-gray-800',
      'Transmutation': 'bg-green-100 text-green-800',
    };
    return colors[school] || 'bg-gray-100 text-gray-800';
  };

  const getLevelDisplay = (level: number) => {
    if (level === 0) return "Cantrip";
    const suffix = level === 1 ? "st" : level === 2 ? "nd" : level === 3 ? "rd" : "th";
    return `${level}${suffix} level`;
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-slate-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <header className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Rules & Spells</h2>
            <p className="text-slate-600">Access D&D 5e spells and rule references</p>
          </div>
          <Button className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white">
            <Plus className="mr-2" size={16} />
            Add Custom Spell
          </Button>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <Input
              placeholder="Search spells and rules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
            <Search className="absolute left-3 top-3 text-slate-400" size={16} />
          </div>

          <div className="flex flex-wrap gap-4">
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
            >
              <option value="">All Levels</option>
              {SPELL_LEVELS.map(level => (
                <option key={level} value={level}>
                  {getLevelDisplay(level)}
                </option>
              ))}
            </select>

            <select
              value={selectedSchool}
              onChange={(e) => setSelectedSchool(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
            >
              <option value="">All Schools</option>
              {SPELL_SCHOOLS.map(school => (
                <option key={school} value={school}>{school}</option>
              ))}
            </select>

            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
            >
              <option value="">All Classes</option>
              {SPELL_CLASSES.map(className => (
                <option key={className} value={className}>{className}</option>
              ))}
            </select>

            <Button variant="outline" onClick={() => {
              setSearchQuery("");
              setSelectedLevel("");
              setSelectedSchool("");
              setSelectedClass("");
            }}>
              <Filter className="mr-2" size={16} />
              Clear Filters
            </Button>
          </div>
        </div>
      </header>

      <Tabs defaultValue="spells" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="spells" className="flex items-center space-x-2">
            <Sparkles size={16} />
            <span>Spells ({filteredSpells.length})</span>
          </TabsTrigger>
          <TabsTrigger value="rules" className="flex items-center space-x-2">
            <Book size={16} />
            <span>Rules Reference</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="spells" className="mt-6">
          {filteredSpells.length === 0 ? (
            <Card className="text-center p-12">
              <CardContent>
                <Sparkles className="mx-auto mb-4 text-slate-400" size={48} />
                <h3 className="text-xl font-semibold mb-4">No Spells Found</h3>
                <p className="text-slate-600 mb-6">
                  {searchQuery || selectedLevel || selectedSchool || selectedClass
                    ? "No spells match your current filters." 
                    : "No spells available. Add some spells to get started."}
                </p>
                <Button className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white">
                  <Plus className="mr-2" size={16} />
                  Add Your First Spell
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredSpells.map((spell) => (
                <Card key={spell.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-2">
                          <Sparkles size={16} />
                          <span>{spell.name}</span>
                        </div>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge variant="outline">{getLevelDisplay(spell.level)}</Badge>
                          <Badge className={getSchoolColor(spell.school)} variant="secondary">
                            {spell.school}
                          </Badge>
                        </div>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-slate-600">Casting Time:</span>
                        <p>{spell.castingTime}</p>
                      </div>
                      <div>
                        <span className="font-medium text-slate-600">Range:</span>
                        <p>{spell.range}</p>
                      </div>
                      <div>
                        <span className="font-medium text-slate-600">Components:</span>
                        <p>{spell.components}</p>
                      </div>
                      <div>
                        <span className="font-medium text-slate-600">Duration:</span>
                        <p>{spell.duration}</p>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <p className="text-sm text-slate-700 line-clamp-3">
                        {spell.description}
                      </p>
                    </div>

                    {spell.higherLevel && (
                      <div>
                        <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                          At Higher Levels
                        </span>
                        <p className="text-sm text-slate-600 mt-1">
                          {spell.higherLevel}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {Array.isArray(spell.classes) && spell.classes.slice(0, 3).map((className) => (
                          <Badge key={className} variant="outline" className="text-xs">
                            {className}
                          </Badge>
                        ))}
                        {Array.isArray(spell.classes) && spell.classes.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{spell.classes.length - 3} more
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        {spell.isCustom ? "Custom" : "Official"}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="rules" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Book size={16} />
                  <span>Combat Rules</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 text-sm mb-4">
                  Initiative, actions, movement, and combat mechanics.
                </p>
                <div className="space-y-2 text-sm">
                  <div>• Initiative Order</div>
                  <div>• Actions in Combat</div>
                  <div>• Movement and Position</div>
                  <div>• Attack Rolls and Damage</div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Book size={16} />
                  <span>Conditions</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 text-sm mb-4">
                  Status effects and their mechanical impacts.
                </p>
                <div className="space-y-2 text-sm">
                  <div>• Blinded</div>
                  <div>• Charmed</div>
                  <div>• Frightened</div>
                  <div>• Poisoned</div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Book size={16} />
                  <span>Ability Checks</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 text-sm mb-4">
                  Skills, saving throws, and ability score usage.
                </p>
                <div className="space-y-2 text-sm">
                  <div>• Skill Checks</div>
                  <div>• Saving Throws</div>
                  <div>• Contest Rules</div>
                  <div>• Advantage/Disadvantage</div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Book size={16} />
                  <span>Magic Rules</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 text-sm mb-4">
                  Spellcasting, spell slots, and magical effects.
                </p>
                <div className="space-y-2 text-sm">
                  <div>• Spell Slots</div>
                  <div>• Concentration</div>
                  <div>• Ritual Casting</div>
                  <div>• Counterspell</div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Book size={16} />
                  <span>Rest and Recovery</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 text-sm mb-4">
                  Short rests, long rests, and hit point recovery.
                </p>
                <div className="space-y-2 text-sm">
                  <div>• Short Rest Benefits</div>
                  <div>• Long Rest Rules</div>
                  <div>• Hit Dice Usage</div>
                  <div>• Spell Slot Recovery</div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Book size={16} />
                  <span>Environment</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 text-sm mb-4">
                  Weather, lighting, terrain, and environmental hazards.
                </p>
                <div className="space-y-2 text-sm">
                  <div>• Light and Vision</div>
                  <div>• Difficult Terrain</div>
                  <div>• Weather Effects</div>
                  <div>• Falling Damage</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
