import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Monster } from "@shared/schema";

interface MonsterCardProps {
  monster: Monster;
  onAddToCombat: (monster: Monster) => void;
}

export default function MonsterCard({ monster, onAddToCombat }: MonsterCardProps) {
  return (
    <div className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer">
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-semibold">{monster.name}</h4>
        <Badge variant="secondary">CR {monster.cr}</Badge>
      </div>
      <div className="text-sm text-slate-600 space-y-1">
        <div className="flex justify-between">
          <span>AC:</span>
          <span>{monster.ac}</span>
        </div>
        <div className="flex justify-between">
          <span>HP:</span>
          <span>{monster.hp}</span>
        </div>
        <div className="flex justify-between">
          <span>Speed:</span>
          <span>{monster.speed}</span>
        </div>
      </div>
      <Button 
        onClick={() => onAddToCombat(monster)}
        className="w-full mt-3 bg-[var(--dnd-blue)] hover:bg-[var(--dnd-blue)]/90 text-white"
        size="sm"
      >
        Add to Combat
      </Button>
    </div>
  );
}
