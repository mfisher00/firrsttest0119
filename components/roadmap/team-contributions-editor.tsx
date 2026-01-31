"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CAPACITY_TEAM_KEYS,
  CAPACITY_UNITS,
  type EpicContribution,
} from "@/lib/types";

type TeamContributionsEditorProps = {
  contributions: EpicContribution[];
  onChange: (next: EpicContribution[]) => void;
  compact?: boolean;
};

export function TeamContributionsEditor({
  contributions,
  onChange,
  compact = false,
}: TeamContributionsEditorProps) {
  const rows = useMemo(
    () =>
      contributions.length > 0
        ? contributions
        : [
            {
              team: CAPACITY_TEAM_KEYS[0],
              capacity: 0,
              unit: CAPACITY_UNITS[0],
            },
          ],
    [contributions]
  );

  const handleUpdate = (index: number, next: EpicContribution) => {
    const updated = [...rows];
    updated[index] = next;
    onChange(updated);
  };

  const handleRemove = (index: number) => {
    const updated = rows.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleAdd = () => {
    onChange([
      ...rows,
      { team: CAPACITY_TEAM_KEYS[0], capacity: 0, unit: CAPACITY_UNITS[0] },
    ]);
  };

  return (
    <div className="space-y-2">
      {rows.map((row, index) => (
        <div
          key={`${row.team}-${index}`}
          className="grid grid-cols-[1fr_80px_120px_auto] items-center gap-2"
        >
          <Select
            value={row.team}
            onValueChange={(value) =>
              handleUpdate(index, { ...row, team: value as typeof row.team })
            }
          >
            <SelectTrigger className={compact ? "h-8" : "h-9"}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CAPACITY_TEAM_KEYS.map((team) => (
                <SelectItem key={team} value={team}>
                  {team}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            type="number"
            min={0}
            value={row.capacity}
            onChange={(event) =>
              handleUpdate(index, {
                ...row,
                capacity: Number(event.target.value) || 0,
              })
            }
            className={compact ? "h-8" : "h-9"}
          />
          <Select
            value={row.unit}
            onValueChange={(value) =>
              handleUpdate(index, { ...row, unit: value as typeof row.unit })
            }
          >
            <SelectTrigger className={compact ? "h-8" : "h-9"}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CAPACITY_UNITS.map((unit) => (
                <SelectItem key={unit} value={unit}>
                  {unit}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={compact ? "h-8 w-8" : "h-9 w-9"}
            onClick={() => handleRemove(index)}
          >
            ×
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={handleAdd}>
        Добавить команду
      </Button>
    </div>
  );
}
