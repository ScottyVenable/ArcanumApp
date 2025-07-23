import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { Input } from "@/components/ui/input";

interface Participant {
  id?: string;
  name: string;
  initiative: number;
  currentHP: number;
  maxHP: number;
  ac: number;
  type: string;
}

interface CombatParticipantProps {
  participant: Participant;
  isActive: boolean;
  combatId: number;
}

export default function CombatParticipant({ participant, isActive, combatId }: CombatParticipantProps) {
  const [damageAmount, setDamageAmount] = useState("");
  const [showDamageInput, setShowDamageInput] = useState(false);

  const dealDamageMutation = useMutation({
    mutationFn: async (damage: number) => {
      // TODO: Update participant HP in combat encounter
      console.log(`Dealing ${damage} damage to ${participant.name}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/combat-encounters/active"] });
      setShowDamageInput(false);
      setDamageAmount("");
    },
  });

  const handleDamage = () => {
    const damage = parseInt(damageAmount);
    if (damage > 0) {
      dealDamageMutation.mutate(damage);
    }
  };

  const hpPercentage = (participant.currentHP / participant.maxHP) * 100;
  const getHPColor = () => {
    if (hpPercentage > 60) return "text-[var(--dnd-green)]";
    if (hpPercentage > 30) return "text-[var(--dnd-gold)]";
    return "text-[var(--dnd-red)]";
  };

  return (
    <div 
      className={`p-4 rounded-lg border ${
        isActive 
          ? "border-l-4 border-l-[var(--dnd-blue)] bg-blue-50" 
          : "border border-slate-200"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
            isActive ? "bg-[var(--dnd-blue)]" : "bg-slate-600"
          }`}>
            {participant.initiative}
          </div>
          <div>
            <h4 className="font-semibold">{participant.name}</h4>
            <p className="text-sm text-slate-600">{participant.type}</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <div className="text-sm text-slate-600">HP</div>
            <div className="font-semibold">
              <span className={getHPColor()}>{participant.currentHP}</span>
              <span className="text-slate-400">/</span>
              <span>{participant.maxHP}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-slate-600">AC</div>
            <div className="font-semibold">{participant.ac}</div>
          </div>
          {showDamageInput ? (
            <div className="flex items-center space-x-2">
              <Input
                type="number"
                placeholder="Damage"
                value={damageAmount}
                onChange={(e) => setDamageAmount(e.target.value)}
                className="w-20"
              />
              <Button 
                size="sm" 
                onClick={handleDamage}
                disabled={!damageAmount || dealDamageMutation.isPending}
                className="bg-[var(--dnd-red)] hover:bg-[var(--dnd-red)]/90 text-white"
              >
                Apply
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  setShowDamageInput(false);
                  setDamageAmount("");
                }}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button 
              size="sm" 
              onClick={() => setShowDamageInput(true)}
              className="bg-[var(--dnd-red)] hover:bg-[var(--dnd-red)]/90 text-white"
            >
              Damage
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
