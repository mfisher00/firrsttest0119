import Link from "next/link"
import { Plus } from "lucide-react"

import { StarsBackground } from "@/components/animate-ui/components/backgrounds/stars"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const products = [
  {
    id: "roadmap-maker",
    name: "Roadmap Maker",
    status: "В работе",
    description:
      "Планирование и визуализация дорожной карты с эпиками, таймлайном и экспортом.",
    highlights: ["Эпики", "Canvas Roadmap", "Экспорт"],
  },
]

const placeholderSlots = Array.from({ length: 5 }, (_, index) => index)

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <StarsBackground
        className="min-h-screen"
        pointerEvents={false}
        starColor="rgba(255, 255, 255, 0.7)"
        speed={70}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-12">
          <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.2em] text-zinc-400">
                Продукты
              </p>
              <h1 className="text-3xl font-semibold">
                Выберите продукт, над которым работаете
              </h1>
              <p className="max-w-2xl text-sm text-zinc-300">
                Здесь собраны все рабочие пространства. Сейчас доступен один
                продукт, остальные слоты можно быстро добавить.
              </p>
            </div>
            <Link
              href="/products/new"
              className="inline-flex items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-800"
            >
              Создать новый продукт
            </Link>
          </header>

          <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <Link key={product.id} href="/roadmap" className="group">
                <Card className="flex h-full flex-col border-zinc-800/70 bg-zinc-900/70 shadow-lg transition group-hover:-translate-y-1 group-hover:border-zinc-600 group-hover:bg-zinc-900/90">
                  <CardHeader className="space-y-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{product.name}</CardTitle>
                      <span className="rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-200">
                        {product.status}
                      </span>
                    </div>
                    <CardDescription className="text-sm text-zinc-300">
                      {product.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto space-y-2 text-sm text-zinc-300">
                    <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                      Кратко
                    </p>
                    <ul className="flex flex-wrap gap-2">
                      {product.highlights.map((item) => (
                        <li
                          key={item}
                          className="rounded-full border border-zinc-700/80 bg-zinc-900/80 px-3 py-1 text-xs"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </Link>
            ))}

            {placeholderSlots.map((slot) => (
              <Link
                key={slot}
                href="/products/new"
                className="group relative flex min-h-[220px] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-700/70 bg-zinc-900/30 text-zinc-400 transition hover:-translate-y-1 hover:border-zinc-500 hover:bg-zinc-900/60"
              >
                <span className="text-sm">Пустой слот</span>
                <span className="text-xs text-zinc-500">
                  Наведите, чтобы добавить
                </span>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 rounded-xl bg-zinc-950/60 text-zinc-100 opacity-0 transition duration-200 group-hover:opacity-100">
                  <Plus className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
                  <span className="text-sm font-medium">
                    Добавить новый продукт
                  </span>
                </div>
              </Link>
            ))}
          </section>
        </div>
      </StarsBackground>
    </main>
  )
}
