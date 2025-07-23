import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { queryClient } from "@/lib/queryClient";
import CombatParticipant from "@/components/combat-participant";
import DiceRoller from "@/components/dice-roller";
import MonsterCard from "@/components/monster-card";
import { Play, Settings, Coffee, Bed, Flag, Plus } from "lucide-react";
import type { CombatEncounter, Monster } from "@shared/schema";

export default function InitiativeTracker() {
  const [currentCampaignId] = useState(1); // This would come from app state/context

  const { data: activeCombat, isLoading: combatLoading } = useQuery<CombatEncounter | null>({
    queryKey: ["/api/combat-encounters/active", { campaignId: currentCampaignId }],
  });

  const { data: monsters = [], isLoading: monstersLoading } = useQuery<Monster[]>({
    queryKey: ["/api/monsters", { campaignId: currentCampaignId }],
  });

  const startCombatMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/combat-encounters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "New Combat",
          campaignId: currentCampaignId,
          participants: [],
          isActive: true,
        }),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/combat-encounters/active"] });
    },
  });

  const nextTurnMutation = useMutation({
    mutationFn: async () => {
      if (!activeCombat) return;
      
      let nextTurn = (activeCombat.currentTurn || 0) + 1;
      let nextRound = activeCombat.round || 1;
      
      const participants = activeCombat.participants as any[];
      if (nextTurn >= participants.length) {
        nextTurn = 0;
        nextRound += 1;
      }

      const response = await fetch(`/api/combat-encounters/${activeCombat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentTurn: nextTurn,
          round: nextRound,
        }),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/combat-encounters/active"] });
    },
  });

  const endCombatMutation = useMutation({
    mutationFn: async () => {
      if (!activeCombat) return;
      
      const response = await fetch(`/api/combat-encounters/${activeCombat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isActive: false,
        }),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/combat-encounters/active"] });
    },
  });

  const participants = (activeCombat?.participants as any[]) || [];
  const currentTurn = activeCombat?.currentTurn || 0;
  const currentRound = activeCombat?.round || 1;

  if (combatLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-4">
            <div className="h-24 bg-slate-200 rounded"></div>
            <div className="h-24 bg-slate-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <header className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Initiative Tracker</h2>
          <p className="text-slate-600">Manage combat turn order and character health</p>
        </div>
        <div className="flex items-center space-x-4">
          {!activeCombat ? (
            <Button 
              onClick={() => startCombatMutation.mutate()}
              disabled={startCombatMutation.isPending}
              className="bg-[var(--dnd-green)] hover:bg-[var(--dnd-green)]/90 text-white"
            >
              <Play className="mr-2" size={16} />
              Start Combat
            </Button>
          ) : (
            <Button 
              onClick={() => endCombatMutation.mutate()}
              disabled={endCombatMutation.isPending}
              className="bg-[var(--dnd-red)] hover:bg-[var(--dnd-red)]/90 text-white"
            >
              <Flag className="mr-2" size={16} />
              End Combat
            </Button>
          )}
          <Button variant="outline">
            <Settings className="mr-2" size={16} />
            Settings
          </Button>
        </div>
      </header>

      {!activeCombat ? (
        <Card className="text-center p-12">
          <CardContent>
            <h3 className="text-xl font-semibold mb-4">No Active Combat</h3>
            <p className="text-slate-600 mb-6">Start a new combat encounter to begin tracking initiative.</p>
            <Button 
              onClick={() => startCombatMutation.mutate()}
              disabled={startCombatMutation.isPending}
              className="bg-[var(--dnd-green)] hover:bg-[var(--dnd-green)]/90 text-white"
            >
              <Play className="mr-2" size={16} />
              Start Combat
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Combat Participants */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Turn Order</CardTitle>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-slate-600">Round:</span>
                      <Badge variant="outline" className="text-[var(--dnd-blue)] border-[var(--dnd-blue)]">
                        {currentRound}
                      </Badge>
                    </div>
                    <Button 
                      onClick={() => nextTurnMutation.mutate()}
                      disabled={nextTurnMutation.isPending}
                      className="bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white"
                      size="sm"
                    >
                      Next Turn
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {participants.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      No participants in combat. Add characters and monsters to begin.
                    </div>
                  ) : (
                    participants.map((participant, index) => (
                      <CombatParticipant
                        key={participant.id || index}
                        participant={participant}
                        isActive={index === currentTurn}
                        combatId={activeCombat.id}
                      />
                    ))
                  )}
                  <Button
                    variant="outline"
                    className="w-full mt-4 border-dashed border-slate-300 hover:border-[var(--dnd-blue)] hover:text-[var(--dnd-blue)]"
                  >
                    <Plus className="mr-2" size={16} />
                    Add Participant
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Combat Tools */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full bg-[var(--dnd-green)] hover:bg-[var(--dnd-green)]/90 text-white">
                  <Play className="mr-2" size={16} />
                  Roll Initiative
                </Button>
                <Button className="w-full bg-[var(--dnd-gold)] hover:bg-[var(--dnd-gold)]/90 text-white">
                  <Coffee className="mr-2" size={16} />
                  Short Rest
                </Button>
                <Button className="w-full bg-[var(--dnd-purple)] hover:bg-[var(--dnd-purple)]/90 text-white">
                  <Bed className="mr-2" size={16} />
                  Long Rest
                </Button>
              </CardContent>
            </Card>

            {/* Conditions Tracker */}
            <Card>
              <CardHeader>
                <CardTitle>Active Conditions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-center py-4 text-slate-500 text-sm">
                    No active conditions
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full border-dashed border-slate-300 hover:border-[var(--dnd-blue)] hover:text-[var(--dnd-blue)]"
                  >
                    <Plus className="mr-2" size={16} />
                    Add Condition
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Dice Roller */}
            <DiceRoller />
          </div>
        </div>
      )}

      {/* Quick Access Tabs */}
      <div className="mt-8">
        <Card>
          <Tabs defaultValue="bestiary" className="w-full">
            <div className="border-b border-slate-200">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="bestiary">Quick Bestiary</TabsTrigger>
                <TabsTrigger value="spells">Spells</TabsTrigger>
                <TabsTrigger value="rules">Rules Reference</TabsTrigger>
                <TabsTrigger value="notes">Session Notes</TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="bestiary" className="p-6">
              {monstersLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-32 bg-slate-200 rounded-lg"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {monsters.slice(0, 6).map((monster) => (
                    <MonsterCard 
                      key={monster.id} 
                      monster={monster} 
                      onAddToCombat={(monster) => {
                        // TODO: Implement add to combat functionality
                        console.log("Adding to combat:", monster.name);
                      }}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="spells" className="p-6">
              <div className="text-center py-8 text-slate-500">
                Spells reference coming soon...
              </div>
            </TabsContent>
            
            <TabsContent value="rules" className="p-6">
              <div className="text-center py-8 text-slate-500">
                Rules reference coming soon...
              </div>
            </TabsContent>
            
            <TabsContent value="notes" className="p-6">
              <div className="text-center py-8 text-slate-500">
                Session notes coming soon...
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}
