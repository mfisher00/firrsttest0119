import Link from "next/link"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export default function NewProductPage() {
  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-zinc-100">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <header className="flex flex-wrap items-center gap-4">
          <div className="text-lg font-semibold">Roadmap Maker</div>
          <Link
            href="/"
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1 text-sm text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-800"
          >
            ← Ко всем продуктам
          </Link>
        </header>

        <Card className="border-zinc-800/70 bg-zinc-900/70">
          <CardHeader>
            <CardTitle>Новый продукт</CardTitle>
            <CardDescription className="text-zinc-300">
              Заполните базовую информацию. Сохранение подключим позже.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">Название</Label>
              <Input
                id="name"
                placeholder="Например, Roadmap Maker"
                className="border-zinc-700 bg-zinc-950/40 text-zinc-100"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Краткое описание</Label>
              <Textarea
                id="description"
                placeholder="2–3 предложения о продукте"
                className="min-h-[120px] border-zinc-700 bg-zinc-950/40 text-zinc-100"
              />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-zinc-500">
                Сейчас это черновик: кнопка пока не сохраняет данные.
              </p>
              <Button
                type="button"
                variant="secondary"
                className="bg-zinc-100 text-zinc-900 hover:bg-white"
              >
                Создать продукт
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
