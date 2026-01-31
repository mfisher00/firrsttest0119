"use client"

import * as React from "react"

import { Card } from "@/components/ui/card"
import { useRoadmap } from "@/app/roadmap-context"
import type { Epic, TeamStream } from "@/lib/types"
import { cn } from "@/lib/utils"

const TEAMS: TeamStream[] = ["Frontend", "Backend", "Mobile", "ALL"]
const WEEK_COUNT = 12
const DEFAULT_DURATION = 2
const ROW_HEIGHT = 56

type DragMode = "move" | "resize" | "from-backlog"

type DragState = {
  epicId: string
  mode: DragMode
  startWeek: number
  durationWeeks: number
  team: TeamStream
}

const getCriticalityClass = (criticality: Epic["criticality"]) => {
  if (criticality === "High") return "bg-red-500/20 text-red-200 border-red-500/40"
  if (criticality === "Medium") return "bg-amber-500/20 text-amber-200 border-amber-500/40"
  return "bg-emerald-500/20 text-emerald-200 border-emerald-500/40"
}

const isOverlap = (a: Epic, b: Epic) => {
  const aStart = a.startWeek
  const aEnd = a.startWeek + a.durationWeeks
  const bStart = b.startWeek
  const bEnd = b.startWeek + b.durationWeeks
  return Math.max(aStart, bStart) < Math.min(aEnd, bEnd)
}

export function RoadmapCanvas() {
  const { roadmap, updateEpic } = useRoadmap()
  const epics = roadmap?.epics ?? []

  const [dragState, setDragState] = React.useState<DragState | null>(null)
  const timelineRef = React.useRef<HTMLDivElement>(null)
  const lastPointerRef = React.useRef<{ x: number; y: number } | null>(null)

  const plannedEpics = epics.filter((epic) => (epic.status ?? "planned") === "planned")
  const backlogEpics = epics.filter((epic) => (epic.status ?? "planned") === "unplanned")

  const conflicts = React.useMemo(() => {
    const map = new Map<string, boolean>()
    for (const epic of plannedEpics) {
      const hasConflict = plannedEpics.some(
        (other) =>
          other.id !== epic.id &&
          other.team === epic.team &&
          isOverlap(epic, other)
      )
      map.set(epic.id, hasConflict)
    }
    return map
  }, [plannedEpics])

  const getWeekFromPointer = (clientX: number) => {
    if (!timelineRef.current) return 0
    const rect = timelineRef.current.getBoundingClientRect()
    const width = rect.width
    const weekWidth = width / WEEK_COUNT
    const offsetX = Math.max(0, Math.min(clientX - rect.left, width - 1))
    return Math.floor(offsetX / weekWidth)
  }

  const getTeamFromPointer = (clientY: number, fallback: TeamStream) => {
    if (!timelineRef.current) return fallback
    const rect = timelineRef.current.getBoundingClientRect()
    const offsetY = clientY - rect.top
    const index = Math.floor(offsetY / ROW_HEIGHT)
    if (index < 0 || index >= TEAMS.length) return fallback
    return TEAMS[index]
  }

  React.useEffect(() => {
    if (!dragState) return

    const handleMove = (event: PointerEvent) => {
      lastPointerRef.current = { x: event.clientX, y: event.clientY }
      const epic = epics.find((e) => e.id === dragState.epicId)
      if (!epic) return

      if (dragState.mode === "resize") {
        const startWeek = epic.startWeek
        const endWeek = Math.min(
          WEEK_COUNT,
          Math.max(startWeek + 1, getWeekFromPointer(event.clientX) + 1)
        )
        updateEpic({
          ...epic,
          durationWeeks: Math.max(1, endWeek - startWeek),
        })
        return
      }

      if (dragState.mode === "from-backlog") {
        return
      }

      const nextStartWeek = Math.min(
        WEEK_COUNT - 1,
        Math.max(0, getWeekFromPointer(event.clientX))
      )
      const nextTeam = getTeamFromPointer(event.clientY, epic.team)

      updateEpic({
        ...epic,
        startWeek: nextStartWeek,
        team: nextTeam,
        status: "planned",
      })
    }

    const handleUp = () => {
      if (dragState.mode === "from-backlog" && lastPointerRef.current) {
        const epic = epics.find((e) => e.id === dragState.epicId)
        if (epic && timelineRef.current) {
          const rect = timelineRef.current.getBoundingClientRect()
          const { x, y } = lastPointerRef.current
          const inside =
            x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
          if (inside) {
            const startWeek = Math.min(
              WEEK_COUNT - 1,
              Math.max(0, getWeekFromPointer(x))
            )
            const team = getTeamFromPointer(y, epic.team)
            updateEpic({
              ...epic,
              status: "planned",
              startWeek,
              durationWeeks: epic.durationWeeks || DEFAULT_DURATION,
              team,
            })
          }
        }
      }
      lastPointerRef.current = null
      setDragState(null)
    }

    window.addEventListener("pointermove", handleMove)
    window.addEventListener("pointerup", handleUp)

    return () => {
      window.removeEventListener("pointermove", handleMove)
      window.removeEventListener("pointerup", handleUp)
    }
  }, [dragState, epics, updateEpic])

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Card className="border-zinc-800 bg-zinc-900/50 p-4">
          <div className="mb-3 text-sm font-medium text-zinc-200">
            Незапланированные
          </div>
          <div className="space-y-2">
            {backlogEpics.length === 0 ? (
              <div className="rounded-md border border-dashed border-zinc-800 px-3 py-6 text-center text-sm text-zinc-500">
                Всё запланировано
              </div>
            ) : (
              backlogEpics.map((epic) => (
                <button
                  key={epic.id}
                  type="button"
                  className={cn(
                    "w-full rounded-lg border px-3 py-2 text-left text-sm transition",
                    getCriticalityClass(epic.criticality),
                    "hover:border-zinc-500"
                  )}
                  onPointerDown={(event) => {
                    event.preventDefault()
                    lastPointerRef.current = {
                      x: event.clientX,
                      y: event.clientY,
                    }
                    setDragState({
                      epicId: epic.id,
                      mode: "from-backlog",
                      startWeek: epic.startWeek,
                      durationWeeks: epic.durationWeeks,
                      team: epic.team,
                    })
                  }}
                >
                  {epic.title}
                </button>
              ))
            )}
          </div>
        </Card>

        <Card className="border-zinc-800 bg-zinc-900/50 p-4">
          <div className="mb-3 flex items-center justify-between text-sm text-zinc-300">
            <span>Roadmap (недели)</span>
            <span className="text-xs text-zinc-500">
              Перетащите эпики на шкалу
            </span>
          </div>
          <div className="mb-2 grid grid-cols-[120px_repeat(12,minmax(0,1fr))] text-xs text-zinc-500">
            <div />
            {Array.from({ length: WEEK_COUNT }).map((_, i) => (
              <div key={i} className="px-1 text-center">
                W{i + 1}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-0">
            <div className="space-y-2 pr-2 text-xs text-zinc-500">
              {TEAMS.map((team) => (
                <div
                  key={team}
                  className="flex h-14 items-center justify-end pr-2"
                >
                  {team}
                </div>
              ))}
            </div>

            <div
              ref={timelineRef}
              className="relative grid"
              style={{
                gridTemplateColumns: `repeat(${WEEK_COUNT}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${TEAMS.length}, ${ROW_HEIGHT}px)`,
                gap: "8px",
              }}
            >
              {plannedEpics.map((epic) => {
                const start = Math.max(0, Math.min(epic.startWeek, WEEK_COUNT - 1))
                const end = Math.max(
                  start + 1,
                  Math.min(WEEK_COUNT, start + epic.durationWeeks)
                )
                const teamIndex = TEAMS.indexOf(epic.team)
                const conflict = conflicts.get(epic.id)

                return (
                  <div
                    key={epic.id}
                    className={cn(
                      "relative flex h-14 items-center rounded-lg border px-2 text-xs",
                      getCriticalityClass(epic.criticality),
                      conflict && "ring-2 ring-red-400"
                    )}
                    style={{
                      gridColumn: `${start + 1} / ${end + 1}`,
                      gridRow: `${teamIndex + 1}`,
                    }}
                    onPointerDown={(event) => {
                      event.preventDefault()
                      lastPointerRef.current = {
                        x: event.clientX,
                        y: event.clientY,
                      }
                      setDragState({
                        epicId: epic.id,
                        mode: "move",
                        startWeek: epic.startWeek,
                        durationWeeks: epic.durationWeeks,
                        team: epic.team,
                      })
                    }}
                  >
                    <span className="truncate">{epic.title}</span>
                    <span className="ml-auto text-[10px] text-zinc-300/70">
                      {epic.durationWeeks}н
                    </span>
                    <button
                      type="button"
                      className="absolute right-1 top-1/2 h-6 w-2 -translate-y-1/2 cursor-ew-resize rounded bg-zinc-200/20"
                      onPointerDown={(event) => {
                        event.preventDefault()
                        event.stopPropagation()
                        lastPointerRef.current = {
                          x: event.clientX,
                          y: event.clientY,
                        }
                        setDragState({
                          epicId: epic.id,
                          mode: "resize",
                          startWeek: epic.startWeek,
                          durationWeeks: epic.durationWeeks,
                          team: epic.team,
                        })
                      }}
                    />
                  </div>
                )
              })}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
