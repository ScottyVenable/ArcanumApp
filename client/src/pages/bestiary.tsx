import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { JsonImportTabs } from "@/components/import/json-import-tabs";
import { Search, Plus, Filter, Upload } from "lucide-react";
import type { Monster } from "@shared/schema";

export default function Bestiary() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCR, setSelectedCR] = useState("");
  const [currentCampaignId] = useState(1);

  const { data: monsters = [], isLoading } = useQuery<Monster[]>({
    queryKey: ["/api/monsters", { campaignId: currentCampaignId }],
  });

  const filteredMonsters = monsters.filter(monster => {
    const matchesSearch = monster.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCR = !selectedCR || monster.cr === selectedCR;
    return matchesSearch && matchesCR;
  });

  const uniqueCRs = Array.from(new Set(monsters.map(m => m.cr))).sort((a, b) => {
    // Custom sort for CR values
    const parseNum = (cr: string) => {
      if (cr.includes('/')) {
        const [num, den] = cr.split('/').map(Number);
        return num / den;
      }
      return parseInt(cr) || 0;
    };
    return parseNum(a) - parseNum(b);
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-slate-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <header className="mb-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Bestiary</h2>
            <p className="text-slate-600">Browse and manage monsters for your campaigns</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Upload className="mr-2" size={16} />
                  Import
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Import Monsters</DialogTitle>
                  <DialogDescription>
                    Import monsters from JSON files, URLs, or use our templates
                  </DialogDescription>
                </DialogHeader>
                <JsonImportTabs 
                  type="monster" 
                  campaignId={currentCampaignId}
                  onImportComplete={() => {
                    // Refresh the monsters list
                    window.location.reload();
                  }}
                />
              </DialogContent>
            </Dialog>
            <Button className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white">
              <Plus className="mr-2" size={16} />
              Add Monster
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Input
              placeholder="Search monsters..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
            <Search className="absolute left-3 top-3 text-slate-400" size={16} />
          </div>
          <div className="flex gap-2">
            <select
              value={selectedCR}
              onChange={(e) => setSelectedCR(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg bg-white min-w-[100px]"
            >
              <option value="">All CR</option>
              {uniqueCRs.map(cr => (
                <option key={cr} value={cr}>CR {cr}</option>
              ))}
            </select>
            <Button variant="outline" className="hidden sm:flex">
              <Filter className="mr-2" size={16} />
              More Filters
            </Button>
          </div>
        </div>
      </header>

      {filteredMonsters.length === 0 ? (
        <Card className="text-center p-12">
          <CardContent>
            <h3 className="text-xl font-semibold mb-4">No Monsters Found</h3>
            <p className="text-slate-600 mb-6">
              {searchQuery || selectedCR 
                ? "No monsters match your current filters." 
                : "Start by adding monsters to your bestiary."}
            </p>
            <Button className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white">
              <Plus className="mr-2" size={16} />
              Add Your First Monster
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMonsters.map((monster) => (
            <Card key={monster.id} className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold">{monster.name}</h3>
                  <Badge variant="secondary">CR {monster.cr}</Badge>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Armor Class:</span>
                    <span className="font-medium">{monster.ac}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Hit Points:</span>
                    <span className="font-medium">{monster.hp}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Speed:</span>
                    <span className="font-medium">{monster.speed}</span>
                  </div>
                  {monster.senses && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">Senses:</span>
                      <span className="font-medium text-xs">{monster.senses}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-200">
                  <div className="flex justify-between items-center">
                    <div className="text-xs text-slate-500">
                      {monster.isCustom ? "Custom" : "Official"}
                    </div>
                    <Button 
                      size="sm" 
                      className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white"
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
