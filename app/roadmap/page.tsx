import Link from "next/link"

import {
  Tab,
  TabGroup,
  TabList,
  TabPanel,
  TabPanels,
} from "@/components/animated-tabs"
import { EpicsScreen } from "@/components/roadmap/epics-screen"
import { ExportScreen } from "@/components/roadmap/export-screen"
import { RoadmapScreen } from "@/components/roadmap/roadmap-screen"

export default function RoadmapPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.2em] text-zinc-500">
              Roadmap
            </p>
            <h1 className="text-3xl font-semibold">Roadmap Maker</h1>
            <p className="max-w-2xl text-sm text-zinc-400">
              Планируйте эпики, визуализируйте дорожную карту и экспортируйте
              результаты в нужном формате.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-800"
          >
            К списку продуктов
          </Link>
        </header>

        <TabGroup defaultValue="epics">
          <TabList>
            <Tab value="epics">Epics</Tab>
            <Tab value="canvas">Roadmap Canvas</Tab>
            <Tab value="export">Export</Tab>
          </TabList>
          <TabPanels>
            <TabPanel value="epics">
              <EpicsScreen />
            </TabPanel>
            <TabPanel value="canvas">
              <RoadmapScreen />
            </TabPanel>
            <TabPanel value="export">
              <ExportScreen />
            </TabPanel>
          </TabPanels>
        </TabGroup>
      </div>
    </main>
  )
}
