import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Users, ShoppingCart, MapPin } from "lucide-react";
import type { Npc, Shop } from "@shared/schema";

export default function NpcsShops() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentCampaignId] = useState(1);

  const { data: npcs = [], isLoading: npcsLoading } = useQuery<Npc[]>({
    queryKey: ["/api/npcs", { campaignId: currentCampaignId }],
  });

  const { data: shops = [], isLoading: shopsLoading } = useQuery<Shop[]>({
    queryKey: ["/api/shops", { campaignId: currentCampaignId }],
  });

  const filteredNpcs = npcs.filter(npc => 
    npc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (npc.occupation && npc.occupation.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredShops = shops.filter(shop => 
    shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    shop.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getShopTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'general':
        return 'bg-blue-100 text-blue-800';
      case 'weapons':
        return 'bg-red-100 text-red-800';
      case 'armor':
        return 'bg-yellow-100 text-yellow-800';
      case 'magic':
        return 'bg-purple-100 text-purple-800';
      case 'tavern':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6">
      <header className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">NPCs & Shops</h2>
            <p className="text-slate-600">Manage characters and establishments in your world</p>
          </div>
          <div className="flex space-x-2">
            <Button className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white">
              <Users className="mr-2" size={16} />
              Add NPC
            </Button>
            <Button className="bg-[var(--dnd-green)] hover:bg-[var(--dnd-green)]/90 text-white">
              <ShoppingCart className="mr-2" size={16} />
              Add Shop
            </Button>
          </div>
        </div>

        <div className="relative">
          <Input
            placeholder="Search NPCs and shops..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
          <Search className="absolute left-3 top-3 text-slate-400" size={16} />
        </div>
      </header>

      <Tabs defaultValue="npcs" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="npcs" className="flex items-center space-x-2">
            <Users size={16} />
            <span>NPCs ({filteredNpcs.length})</span>
          </TabsTrigger>
          <TabsTrigger value="shops" className="flex items-center space-x-2">
            <ShoppingCart size={16} />
            <span>Shops ({filteredShops.length})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="npcs" className="mt-6">
          {npcsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-48 bg-slate-200 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : filteredNpcs.length === 0 ? (
            <Card className="text-center p-12">
              <CardContent>
                <h3 className="text-xl font-semibold mb-4">No NPCs Found</h3>
                <p className="text-slate-600 mb-6">
                  {searchQuery 
                    ? "No NPCs match your search." 
                    : "Start by adding NPCs to your campaign."}
                </p>
                <Button className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white">
                  <Plus className="mr-2" size={16} />
                  Create Your First NPC
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNpcs.map((npc) => (
                <Card key={npc.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <CardTitle className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-2">
                          <Users size={16} />
                          <span>{npc.name}</span>
                        </div>
                        {npc.race && (
                          <p className="text-sm text-slate-600 mt-1">{npc.race}</p>
                        )}
                      </div>
                      {npc.occupation && (
                        <Badge variant="secondary">{npc.occupation}</Badge>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {npc.description && (
                      <p className="text-slate-600 text-sm mb-4 line-clamp-3">
                        {npc.description}
                      </p>
                    )}

                    {npc.personality && (
                      <div className="mb-4">
                        <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                          Personality
                        </span>
                        <p className="text-sm text-slate-600 mt-1">
                          {npc.personality}
                        </p>
                      </div>
                    )}

                    {npc.locationId && (
                      <div className="flex items-center text-sm text-slate-500 mb-4">
                        <MapPin size={14} className="mr-1" />
                        <span>Location assigned</span>
                      </div>
                    )}

                    <div className="flex justify-between items-center">
                      <div className="text-xs text-slate-500">
                        Campaign NPC
                      </div>
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="shops" className="mt-6">
          {shopsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-48 bg-slate-200 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : filteredShops.length === 0 ? (
            <Card className="text-center p-12">
              <CardContent>
                <h3 className="text-xl font-semibold mb-4">No Shops Found</h3>
                <p className="text-slate-600 mb-6">
                  {searchQuery 
                    ? "No shops match your search." 
                    : "Start by adding shops to your campaign."}
                </p>
                <Button className="bg-[var(--dnd-green)] hover:bg-[var(--dnd-green)]/90 text-white">
                  <Plus className="mr-2" size={16} />
                  Create Your First Shop
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredShops.map((shop) => (
                <Card key={shop.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <CardTitle className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-2">
                          <ShoppingCart size={16} />
                          <span>{shop.name}</span>
                        </div>
                        {shop.keeper && (
                          <p className="text-sm text-slate-600 mt-1">
                            Keeper: {shop.keeper}
                          </p>
                        )}
                      </div>
                      <Badge className={getShopTypeColor(shop.type)} variant="secondary">
                        {shop.type}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {shop.description && (
                      <p className="text-slate-600 text-sm mb-4 line-clamp-3">
                        {shop.description}
                      </p>
                    )}

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">Inventory Items:</span>
                        <span className="font-medium">
                          {Array.isArray(shop.inventory) ? shop.inventory.length : 0}
                        </span>
                      </div>
                      
                      {shop.locationId && (
                        <div className="flex items-center text-sm text-slate-500">
                          <MapPin size={14} className="mr-1" />
                          <span>Location assigned</span>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-center">
                      <div className="text-xs text-slate-500">
                        Campaign Shop
                      </div>
                      <Button size="sm" variant="outline">
                        View Inventory
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
