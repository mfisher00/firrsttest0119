"use client"

import * as React from "react"

import {
   Table,
   TableBody,
   TableCell,
   TableHead,
   TableHeader,
   TableRow,
 } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
 } from "@/components/ui/select"
import type { Epic, TeamStream, Criticality } from "@/lib/types"
import { cn } from "@/lib/utils"
 
const TEAMS: TeamStream[] = ["Frontend", "Backend", "Mobile", "ALL"]
const CRITICALITIES: Criticality[] = ["Low", "Medium", "High"]
const STATUSES: Array<{ value: NonNullable<Epic["status"]>; label: string }> = [
  { value: "planned", label: "Запланирован" },
  { value: "unplanned", label: "Не запланирован" },
]

type PlanningTableProps = {
  epics: Epic[]
  onUpdateEpic: (epic: Epic) => void
}

export function PlanningTable({ epics, onUpdateEpic }: PlanningTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/50">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="min-w-[260px] text-zinc-400">Эпик</TableHead>
            <TableHead className="min-w-[140px] text-zinc-400">
              Критичность
            </TableHead>
            <TableHead className="min-w-[160px] text-zinc-400">Команда</TableHead>
            <TableHead className="min-w-[120px] text-zinc-400">
              Capacity
            </TableHead>
            <TableHead className="min-w-[120px] text-zinc-400">
              Старт (нед.)
            </TableHead>
            <TableHead className="min-w-[120px] text-zinc-400">
              Длит. (нед.)
            </TableHead>
            <TableHead className="min-w-[120px] text-zinc-400">
              Конец (нед.)
            </TableHead>
            <TableHead className="min-w-[160px] text-zinc-400">Статус</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {epics.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="py-10 text-center text-zinc-500">
                Пока нет эпиков для планирования.
              </TableCell>
            </TableRow>
          ) : (
            epics.map((epic) => {
              const endWeek = epic.startWeek + epic.durationWeeks
              const status = epic.status ?? "planned"

              return (
                <TableRow key={epic.id} className="hover:bg-zinc-900/40">
                  <TableCell className="align-top">
                    <Input
                      value={epic.title}
                      onChange={(event) =>
                        onUpdateEpic({ ...epic, title: event.target.value })
                      }
                      className="h-9"
                    />
                  </TableCell>
                  <TableCell className="align-top">
                    <Select
                      value={epic.criticality}
                      onValueChange={(value) =>
                        onUpdateEpic({
                          ...epic,
                          criticality: value as Criticality,
                        })
                      }
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CRITICALITIES.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="align-top">
                    <Select
                      value={epic.team}
                      onValueChange={(value) =>
                        onUpdateEpic({ ...epic, team: value as TeamStream })
                      }
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TEAMS.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="align-top">
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={epic.capacityPercent}
                      onChange={(event) => {
                        const next = Math.min(
                          100,
                          Math.max(0, Number(event.target.value) || 0)
                        )
                        onUpdateEpic({ ...epic, capacityPercent: next })
                      }}
                      className="h-9"
                    />
                  </TableCell>
                  <TableCell className="align-top">
                    <Input
                      type="number"
                      min={0}
                      value={epic.startWeek}
                      onChange={(event) =>
                        onUpdateEpic({
                          ...epic,
                          startWeek: Math.max(
                            0,
                            Number(event.target.value) || 0
                          ),
                        })
                      }
                      className="h-9"
                    />
                  </TableCell>
                  <TableCell className="align-top">
                    <Input
                      type="number"
                      min={1}
                      value={epic.durationWeeks}
                      onChange={(event) =>
                        onUpdateEpic({
                          ...epic,
                          durationWeeks: Math.max(
                            1,
                            Number(event.target.value) || 1
                          ),
                        })
                      }
                      className="h-9"
                    />
                  </TableCell>
                  <TableCell className="align-top">
                    <div
                      className={cn(
                        "flex h-9 items-center rounded-md border border-zinc-800 bg-zinc-950/40 px-3 text-sm text-zinc-300"
                      )}
                    >
                      {endWeek}
                    </div>
                  </TableCell>
                  <TableCell className="align-top">
                    <Select
                      value={status}
                      onValueChange={(value) =>
                        onUpdateEpic({
                          ...epic,
                          status: value as Epic["status"],
                        })
                      }
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>
    </div>
  )
}
