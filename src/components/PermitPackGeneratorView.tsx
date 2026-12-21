"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  generatePermitPack,
  OriginCountry,
  PermitGeneratorInput,
} from "@/lib/permitGenerator";
import { JURISDICTION_META } from "@/data/regulatoryKB";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  CalendarRange,
  CheckSquare,
  Download,
  FileCheck2,
  FileText,
  Landmark,
  Printer,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";

interface PermitPackGeneratorViewProps {
  presetInput?: Partial<PermitGeneratorInput> | null;
}

export function PermitPackGeneratorView({
  presetInput,
}: PermitPackGeneratorViewProps) {
  const [form, setForm] = useState<PermitGeneratorInput>({
    campaignName: "OP-SICILY-WEST Recovery Campaign",
    originCountry: "IT",
    offloadingPort: "Cádiz (APBC Zona Franca — OEC R4/R5 Plant)",
    hasShoreEndBMH: true,
    hasRepeaters: true,
    hasNatura2000: true,
    estimatedLengthKm: 1420,
    repeaterCount: 22,
  });

  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (presetInput) {
      setForm((prev) => ({
        ...prev,
        ...presetInput,
      }));
    }
  }, [presetInput]);

  const pack = useMemo(() => generatePermitPack(form), [form]);

  const totalWeeksGrid = Math.max(16, pack.totalCriticalPathWeeks);

  const handleDownloadMarkdown = () => {
    const blob = new Blob([pack.markdownBrief], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = form.campaignName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    a.href = url;
    a.download = `OEC-Permit-Pack-${form.originCountry}-${slug || "campaign"}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const toggleDocCheck = (id: string) => {
    setCheckedDocs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const originCountries: { code: OriginCountry; label: string }[] = [
    { code: "IT", label: "Italy EEZ (MASE / Capitaneria)" },
    { code: "UK", label: "United Kingdom (MMO / Crown Estate)" },
    { code: "FR", label: "France EEZ (PREMAR / DDTM Loi sur l'Eau)" },
    { code: "ES", label: "Spain EEZ (MITECO / Costas DPMT)" },
    { code: "GR", label: "Greece EEZ (YPEN / Antiquities EUA)" },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* LEFT: Guided Campaign Parameters Form */}
      <Card className="no-print border-slate-800/90 bg-slate-900/70 lg:col-span-4">
        <CardHeader className="border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-sky-400" />
            <CardTitle className="text-sm font-semibold text-white">
              Campaign Parameters
            </CardTitle>
          </div>
          <p className="text-xs text-slate-400">
            Configure route jurisdiction & technical liabilities to synthesize the Desktop Study & Permit Pack.
          </p>
        </CardHeader>

        <CardContent className="space-y-4 pt-4 text-xs">
          {/* Campaign Name */}
          <div className="space-y-1.5">
            <label className="font-medium text-slate-300">
              Campaign / Cable System Name
            </label>
            <Input
              value={form.campaignName}
              onChange={(e) =>
                setForm({ ...form, campaignName: e.target.value })
              }
            />
          </div>

          {/* Origin Country */}
          <div className="space-y-1.5">
            <label className="font-medium text-slate-300">
              Departure / Recovery EEZ Jurisdiction
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              {originCountries.map((oc) => (
                <button
                  key={oc.code}
                  type="button"
                  onClick={() => setForm({ ...form, originCountry: oc.code })}
                  className={cn(
                    "flex items-center justify-between rounded-md border px-3 py-2 text-left transition-colors",
                    form.originCountry === oc.code
                      ? "border-sky-500 bg-sky-500/15 text-white"
                      : "border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-800/70"
                  )}
                >
                  <span className="font-medium">{oc.label}</span>
                  <span
                    className={cn(
                      "rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                      JURISDICTION_META[oc.code].badgeClass
                    )}
                  >
                    {oc.code}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Offloading Port */}
          <div className="space-y-1.5">
            <label className="font-medium text-slate-300">
              Offloading & Recycling Port (Default: Cádiz)
            </label>
            <Input
              value={form.offloadingPort}
              onChange={(e) =>
                setForm({ ...form, offloadingPort: e.target.value })
              }
            />
          </div>

          {/* Length & Repeaters numeric */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-400">
                Route Length (km)
              </label>
              <Input
                type="number"
                min={10}
                max={15000}
                value={form.estimatedLengthKm}
                onChange={(e) =>
                  setForm({
                    ...form,
                    estimatedLengthKm: Math.max(1, Number(e.target.value) || 0),
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-400">
                Repeater Units
              </label>
              <Input
                type="number"
                min={0}
                max={300}
                disabled={!form.hasRepeaters}
                value={form.hasRepeaters ? form.repeaterCount : 0}
                onChange={(e) =>
                  setForm({
                    ...form,
                    repeaterCount: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </div>
          </div>

          {/* 3 Boolean Regulatory Switches */}
          <div className="space-y-2.5 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-medium text-slate-200">
                  Shore-End & Beach Manhole (BMH)
                </div>
                <div className="text-[11px] text-slate-400">
                  Triggers coastal lease surrender & bond release inspection
                </div>
              </div>
              <Switch
                checked={form.hasShoreEndBMH}
                onCheckedChange={(val) =>
                  setForm({ ...form, hasShoreEndBMH: val })
                }
              />
            </div>

            <div className="border-t border-slate-800/80 pt-2.5 flex items-center justify-between gap-2">
              <div>
                <div className="font-medium text-slate-200">
                  Submarine Repeaters / Amplifiers
                </div>
                <div className="text-[11px] text-slate-400">
                  Triggers Basel Entry A1180 PIC & bank guarantee
                </div>
              </div>
              <Switch
                checked={form.hasRepeaters}
                onCheckedChange={(val) =>
                  setForm({
                    ...form,
                    hasRepeaters: val,
                    repeaterCount: val && form.repeaterCount === 0 ? 14 : form.repeaterCount,
                  })
                }
              />
            </div>

            <div className="border-t border-slate-800/80 pt-2.5 flex items-center justify-between gap-2">
              <div>
                <div className="font-medium text-slate-200">
                  Natura 2000 / Marine Protected Area
                </div>
                <div className="text-[11px] text-slate-400">
                  Triggers VIncA / HRA / EIN / EOM habitat assessment
                </div>
              </div>
              <Switch
                checked={form.hasNatura2000}
                onCheckedChange={(val) =>
                  setForm({ ...form, hasNatura2000: val })
                }
              />
            </div>
          </div>

          {/* Export Buttons */}
          <div className="flex flex-col gap-2 pt-1">
            <Button onClick={handleDownloadMarkdown} className="w-full">
              <Download className="h-3.5 w-3.5" />
              Download Permit Brief (.md)
            </Button>
            <Button
              variant="outline"
              onClick={handlePrintPdf}
              className="w-full"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save Official PDF Pack
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* RIGHT: Generated Gantt, Authorities & Compliance Dossier */}
      <div className="print-area space-y-4 lg:col-span-8">
        {/* Top Summary Header Card */}
        <Card className="border-slate-800/90 bg-slate-900/70">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                      JURISDICTION_META[form.originCountry].badgeClass
                    )}
                  >
                    {form.originCountry} → ES (CÁDIZ)
                  </span>
                  <h2 className="text-base font-bold text-white">
                    {form.campaignName}
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {form.estimatedLengthKm.toLocaleString()} km recovery •{" "}
                  {form.hasShoreEndBMH
                    ? "Shore-End + BMH Surrender"
                    : "Offshore EEZ Only"}{" "}
                  •{" "}
                  {form.hasRepeaters
                    ? `${form.repeaterCount} Repeaters (Basel A1180)`
                    : "Unrepeatered (Basel B1115)"}{" "}
                  • {form.hasNatura2000 ? "Natura 2000 EIA Active" : "Standard Screening"}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 py-2 text-right">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                    Critical Path
                  </div>
                  <div className="font-mono text-xl font-bold text-white">
                    {pack.totalCriticalPathWeeks} Weeks
                  </div>
                  <div className="font-mono text-[10px] text-slate-300">
                    ~{pack.totalCriticalPathWeeks * 7} calendar days
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
              <div className="flex items-start gap-2 rounded border border-amber-500/25 bg-amber-950/25 p-2.5 text-[11px] text-amber-200">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>{pack.elliFRiskAdvisory}</span>
              </div>
              <div className="flex items-start gap-2 rounded border border-slate-800 bg-slate-950/60 p-2.5 text-[11px] text-slate-300">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{pack.estimatedBondExposureNote}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Simplified Regulatory Gantt Chart */}
        <Card className="border-slate-800/90 bg-slate-900/70">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-800/80 py-3">
            <div className="flex items-center gap-2">
              <CalendarRange className="h-4 w-4 text-sky-400" />
              <CardTitle className="text-sm font-semibold text-white">
                Estimated Regulatory Gantt Schedule (Weeks 1–{totalWeeksGrid})
              </CardTitle>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> Critical Gate
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/80" /> Parallel Filing
              </span>
            </div>
          </CardHeader>

          <CardContent className="p-4">
            {/* Week Header Ruler */}
            <div className="mb-2 hidden sm:grid sm:grid-cols-12 sm:gap-2 text-[10px] font-mono text-slate-500">
              <div className="col-span-5 uppercase tracking-wider">
                Workstream / Permit Gate
              </div>
              <div className="col-span-7 flex justify-between px-1">
                {Array.from({ length: totalWeeksGrid }, (_, i) => (
                  <span key={i}>W{i + 1}</span>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {pack.ganttPhases.map((g) => {
                const leftPct = ((g.startWeek - 1) / totalWeeksGrid) * 100;
                const widthPct = (g.durationWeeks / totalWeeksGrid) * 100;
                const endWeek = g.startWeek + g.durationWeeks - 1;

                return (
                  <div
                    key={g.id}
                    className="grid grid-cols-1 gap-2 rounded-md border border-slate-800/80 bg-slate-950/50 p-2.5 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="sm:col-span-5 pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] text-sky-400">
                          {g.id}
                        </span>
                        <span className="text-xs font-medium text-slate-100">
                          {g.phase}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[10px] text-slate-400 truncate">
                        {g.authority}
                      </div>
                    </div>

                    <div className="sm:col-span-7">
                      <div className="relative h-6 w-full rounded bg-slate-900 border border-slate-800/90 overflow-hidden">
                        <div
                          style={{
                            left: `${leftPct}%`,
                            width: `${Math.min(100 - leftPct, widthPct)}%`,
                          }}
                          className={cn(
                            "absolute top-1 bottom-1 flex items-center justify-between rounded px-2 font-mono text-[10px] font-semibold text-slate-950",
                            g.critical ? "bg-sky-400" : "bg-emerald-400"
                          )}
                        >
                          <span className="truncate">
                            W{g.startWeek}–W{endWeek} ({g.durationWeeks}w)
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Competent Authorities + Mandatory Dossier Checklist */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          {/* Authorities to Contact */}
          <Card className="border-slate-800/90 bg-slate-900/70 xl:col-span-5">
            <CardHeader className="border-b border-slate-800/80 py-3">
              <div className="flex items-center gap-2">
                <Landmark className="h-4 w-4 text-amber-400" />
                <CardTitle className="text-sm font-semibold text-white">
                  Competent Authorities ({pack.authorities.length})
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 p-4">
              {pack.authorities.map((auth, idx) => (
                <div
                  key={idx}
                  className="rounded-md border border-slate-800 bg-slate-950/60 p-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">
                      {auth.name}
                    </span>
                    <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                      {auth.slaLeadTime}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    {auth.role}
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-slate-500">
                    {auth.jurisdiction}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Mandatory Documents & Desktop Study Skeleton */}
          <Card className="border-slate-800/90 bg-slate-900/70 xl:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-800/80 py-3">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-emerald-400" />
                <CardTitle className="text-sm font-semibold text-white">
                  Mandatory Permit & Desktop Study Checklist ({pack.documents.length})
                </CardTitle>
              </div>
              <div className="no-print flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadMarkdown}
                >
                  <FileText className="h-3 w-3" /> .MD
                </Button>
                <Button variant="outline" size="sm" onClick={handlePrintPdf}>
                  <Printer className="h-3 w-3" /> PDF
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-2.5 p-4">
              {pack.documents.map((doc) => {
                const isChecked = !!checkedDocs[doc.id];
                return (
                  <div
                    key={doc.id}
                    onClick={() => toggleDocCheck(doc.id)}
                    className={cn(
                      "cursor-pointer rounded-md border p-2.5 transition-colors",
                      isChecked
                        ? "border-emerald-500/40 bg-emerald-950/20"
                        : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="mt-0.5 h-3.5 w-3.5 rounded border-slate-700 bg-slate-900 accent-sky-500"
                      />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={cn(
                              "text-xs font-semibold",
                              isChecked
                                ? "line-through text-slate-400"
                                : "text-slate-100"
                            )}
                          >
                            {doc.title}
                          </span>
                          <Badge variant="secondary" className="text-[10px]">
                            {doc.category}
                          </Badge>
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-sky-300/90">
                          {doc.id} • {doc.legalBasis}
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {doc.notes}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* DTS Chapter Skeleton Preview */}
              <div className="mt-3 rounded-md border border-slate-800 bg-slate-950/80 p-3">
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  <CheckSquare className="h-3.5 w-3.5 text-sky-400" />
                  Included Desktop Study (DTS) Pack Chapters in Export
                </div>
                <ol className="grid grid-cols-1 gap-1 text-[11px] text-slate-400 sm:grid-cols-2 list-decimal pl-4">
                  <li>Turn-Key Liability & Bond Perimeter</li>
                  <li>RPL Bathymetry (0–12 NM vs EEZ)</li>
                  <li>ICPC 500 m Active Asset Crossings</li>
                  <li>Natura 2000 & Seabed Habitat Baseline</li>
                  <li>Basel A1180 / B1115 Chain-of-Custody</li>
                  <li>C/S Elli F Recovery & Cádiz Offload Plan</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
