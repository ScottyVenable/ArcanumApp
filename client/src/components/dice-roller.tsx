import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const diceTypes = [
  { sides: 4, label: "d4" },
  { sides: 6, label: "d6" },
  { sides: 8, label: "d8" },
  { sides: 10, label: "d10" },
  { sides: 12, label: "d12" },
  { sides: 20, label: "d20" },
];

export default function DiceRoller() {
  const [lastRoll, setLastRoll] = useState<{ result: number; dice: string } | null>(null);

  const rollDice = (sides: number, label: string) => {
    const result = Math.floor(Math.random() * sides) + 1;
    setLastRoll({ result, dice: label });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Dice</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {diceTypes.map(({ sides, label }) => (
            <Button
              key={label}
              variant="outline"
              onClick={() => rollDice(sides, label)}
              className={`${
                label === "d20" 
                  ? "bg-[var(--dnd-blue)] text-white hover:bg-[var(--dnd-blue)]/90" 
                  : "hover:bg-slate-50"
              }`}
            >
              {label}
            </Button>
          ))}
        </div>
        <div className="text-center p-3 bg-slate-50 rounded">
          <span className="text-sm text-slate-600">Last Roll: </span>
          {lastRoll ? (
            <>
              <span className="font-bold text-[var(--dnd-blue)]">{lastRoll.result}</span>
              <span className="text-slate-400 text-sm ml-1">({lastRoll.dice})</span>
            </>
          ) : (
            <span className="text-slate-400">-</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
