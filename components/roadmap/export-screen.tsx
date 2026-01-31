"use client";

import { useRef, useMemo } from "react";
import NextImage from "next/image";
import { useRoadmap } from "@/app/roadmap-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Copy, Download } from "lucide-react";
import {
  roadmapToJson,
  epicsToCsv,
  onePageSummary,
  roadmapToSvg,
} from "@/lib/export";
import { cn } from "@/lib/utils";

export function ExportScreen() {
  const { roadmap } = useRoadmap();
  const svgRef = useRef<HTMLImageElement>(null);
  // #region agent log
  fetch("http://127.0.0.1:7242/ingest/618e8be8-70da-405b-bfea-587bc2b448cd", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: "debug-session",
      runId: "baseline",
      hypothesisId: "H4",
      location: "components/roadmap/export-screen.tsx:19",
      message: "ExportScreen render",
      data: { hasRoadmap: Boolean(roadmap) },
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // #endregion

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
  };

  const downloadFile = (
    content: string,
    filename: string,
    mime: string
  ) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPng = () => {
    if (!roadmap) return;
    const svgString = roadmapToSvg(roadmap);
    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#18181b";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((b) => {
          if (!b) return;
          const u = URL.createObjectURL(b);
          const a = document.createElement("a");
          a.href = u;
          a.download = `${roadmap.params.productName.replace(/\s+/g, "-")}-roadmap.png`;
          a.click();
          URL.revokeObjectURL(u);
        }, "image/png");
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const baseName = roadmap?.params.productName
    ? roadmap.params.productName.replace(/\s+/g, "-")
    : "roadmap";
  const json = roadmap ? roadmapToJson(roadmap) : "";
  const csv = roadmap ? epicsToCsv(roadmap.epics) : "";
  const summary = roadmap ? onePageSummary(roadmap) : "";
  const svgString = useMemo(
    () => (roadmap ? roadmapToSvg(roadmap) : ""),
    [roadmap]
  );
  const svgSize = useMemo(() => {
    const match = svgString.match(/width="(\d+)"[^>]*height="(\d+)"/);
    if (match) {
      return { width: Number(match[1]), height: Number(match[2]) };
    }
    return { width: 1200, height: 600 };
  }, [svgString]);

  if (!roadmap) {
    return (
      <Card className="border-zinc-800 bg-zinc-900/50">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <p className="text-zinc-500">
            Сначала добавьте эпики на вкладке «Epics» или сгенерируйте из
            шаблона.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Визуальный roadmap: PNG / SVG */}
      <Card className="border-zinc-800 bg-zinc-900/50 overflow-hidden">
        <CardHeader className="border-b border-zinc-800">
          <CardTitle className="text-zinc-200">
            Визуальный roadmap
          </CardTitle>
          <p className="text-sm text-zinc-500">
            PNG, SVG визуализации дорожной карты
          </p>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                downloadFile(svgString, `${baseName}-roadmap.svg`, "image/svg+xml")
              }
            >
              <Download className="mr-1 h-4 w-4" />
              Скачать SVG
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={downloadPng}
            >
              <Download className="mr-1 h-4 w-4" />
              Скачать PNG
            </Button>
          </div>
          <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-950 p-2 overflow-auto max-h-[280px]">
            <NextImage
              ref={svgRef}
              src={`data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgString)))}`}
              alt="Roadmap preview"
              width={svgSize.width}
              height={svgSize.height}
              unoptimized
              className="h-auto max-w-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Список эпиков: CSV / JSON */}
      <Card className="border-zinc-800 bg-zinc-900/50 overflow-hidden">
        <CardHeader className="border-b border-zinc-800">
          <CardTitle className="text-zinc-200">Список эпиков</CardTitle>
          <p className="text-sm text-zinc-500">CSV, JSON</p>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => copyToClipboard(csv)}
            >
              <Copy className="mr-1 h-4 w-4" />
              Копировать CSV
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                downloadFile(csv, `${baseName}-epics.csv`, "text/csv")
              }
            >
              <Download className="mr-1 h-4 w-4" />
              Скачать CSV
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => copyToClipboard(json)}
            >
              <Copy className="mr-1 h-4 w-4" />
              Копировать JSON
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                downloadFile(json, `${baseName}-roadmap.json`, "application/json")
              }
            >
              <Download className="mr-1 h-4 w-4" />
              Скачать JSON
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* One-page summary */}
      <Card className="border-zinc-800 bg-zinc-900/50 overflow-hidden">
        <CardHeader className="border-b border-zinc-800">
          <CardTitle className="text-zinc-200">One-page summary</CardTitle>
          <p className="text-sm text-zinc-500">
            Цель, риски, допущения, метрики
          </p>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="flex flex-wrap gap-2 mb-4">
            <Button
              size="sm"
              variant="outline"
              onClick={() => copyToClipboard(summary)}
            >
              <Copy className="mr-1 h-4 w-4" />
              Копировать
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                downloadFile(
                  summary,
                  `${baseName}-summary.md`,
                  "text/markdown"
                )
              }
            >
              <Download className="mr-1 h-4 w-4" />
              Скачать MD
            </Button>
          </div>
          <pre
            className={cn(
              "max-h-[320px] overflow-auto rounded-lg border border-zinc-800 bg-zinc-950 p-4 text-xs",
              "font-mono whitespace-pre-wrap break-words text-zinc-300"
            )}
          >
            <code>{summary}</code>
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
