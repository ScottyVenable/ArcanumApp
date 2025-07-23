import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Plus, MapPin, Users, ShoppingCart } from "lucide-react";
import type { Location } from "@shared/schema";

export default function Locations() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [currentCampaignId] = useState(1);

  const { data: locations = [], isLoading } = useQuery<Location[]>({
    queryKey: ["/api/locations", { campaignId: currentCampaignId }],
  });

  const filteredLocations = locations.filter(location => {
    const matchesSearch = location.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = !selectedType || location.type === selectedType;
    return matchesSearch && matchesType;
  });

  const locationTypes = Array.from(new Set(locations.map(l => l.type)));

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'city':
      case 'town':
      case 'village':
        return <Users size={16} />;
      case 'dungeon':
      case 'cave':
        return <MapPin size={16} />;
      case 'shop':
      case 'tavern':
        return <ShoppingCart size={16} />;
      default:
        return <MapPin size={16} />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'city':
        return 'bg-blue-100 text-blue-800';
      case 'town':
        return 'bg-green-100 text-green-800';
      case 'village':
        return 'bg-yellow-100 text-yellow-800';
      case 'dungeon':
        return 'bg-red-100 text-red-800';
      case 'wilderness':
        return 'bg-emerald-100 text-emerald-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-slate-200 rounded-lg"></div>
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
            <h2 className="text-2xl font-bold text-slate-900">Locations</h2>
            <p className="text-slate-600">Manage places and settings for your campaign</p>
          </div>
          <Button className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white">
            <Plus className="mr-2" size={16} />
            Add Location
          </Button>
        </div>

        <div className="flex space-x-4">
          <div className="relative flex-1">
            <Input
              placeholder="Search locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
            <Search className="absolute left-3 top-3 text-slate-400" size={16} />
          </div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
          >
            <option value="">All Types</option>
            {locationTypes.map(type => (
              <option key={type} value={type} className="capitalize">{type}</option>
            ))}
          </select>
        </div>
      </header>

      {filteredLocations.length === 0 ? (
        <Card className="text-center p-12">
          <CardContent>
            <h3 className="text-xl font-semibold mb-4">No Locations Found</h3>
            <p className="text-slate-600 mb-6">
              {searchQuery || selectedType 
                ? "No locations match your current filters." 
                : "Start by adding locations to your campaign."}
            </p>
            <Button className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white">
              <Plus className="mr-2" size={16} />
              Create Your First Location
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLocations.map((location) => (
            <Card key={location.id} className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    {getTypeIcon(location.type)}
                    <span>{location.name}</span>
                  </div>
                  <Badge className={getTypeColor(location.type)} variant="secondary">
                    {location.type}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {location.description && (
                  <p className="text-slate-600 text-sm mb-4 line-clamp-3">
                    {location.description}
                  </p>
                )}

                <div className="space-y-2">
                  {location.npcs && Array.isArray(location.npcs) && location.npcs.length > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 flex items-center">
                        <Users size={14} className="mr-1" />
                        NPCs:
                      </span>
                      <span className="font-medium">{(location.npcs as any[]).length}</span>
                    </div>
                  )}
                  
                  {location.shops && Array.isArray(location.shops) && location.shops.length > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 flex items-center">
                        <ShoppingCart size={14} className="mr-1" />
                        Shops:
                      </span>
                      <span className="font-medium">{(location.shops as any[]).length}</span>
                    </div>
                  )}
                  
                  {location.encounters && Array.isArray(location.encounters) && location.encounters.length > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 flex items-center">
                        <MapPin size={14} className="mr-1" />
                        Encounters:
                      </span>
                      <span className="font-medium">{(location.encounters as any[]).length}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-center">
                  <div className="text-xs text-slate-500">
                    Campaign Location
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
    </div>
  );
}
