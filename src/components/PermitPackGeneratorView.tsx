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
import { cn, formatEUR } from "@/lib/utils";
import {
  AlertTriangle,
  CalendarRange,
  CheckSquare,
  Download,
  FileCheck2,
  FileText,
  Landmark,
  Printer,
  Recycle,
  Scale,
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
    hasCoalTarBitumen: false,
    hasNatura2000: true,
    estimatedLengthKm: 1420,
    territorialSea0to12NmKm: 24,
    repeaterCount: 22,
    activeCrossingsCount: 3,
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
              Campaign & Route Engineering Inputs
            </CardTitle>
          </div>
          <p className="text-xs text-slate-400">
            Configure EEZ, 12 NM territorial split, repeaters, and bitumen chemistry to compute the Desktop Study, Basel Guarantee & Permit Pack.
          </p>
        </CardHeader>

        <CardContent className="space-y-3.5 pt-4 text-xs">
          <div className="space-y-1">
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

          <div className="space-y-1.5">
            <label className="font-medium text-slate-300">
              Departure / Coastal EEZ Jurisdiction
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              {originCountries.map((oc) => (
                <button
                  key={oc.code}
                  type="button"
                  onClick={() => setForm({ ...form, originCountry: oc.code })}
                  className={cn(
                    "flex items-center justify-between rounded-md border px-3 py-1.5 text-left transition-colors",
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

          <div className="space-y-1">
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

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400">
                Total Route (km)
              </label>
              <Input
                type="number"
                min={10}
                max={15000}
                value={form.estimatedLengthKm}
                onChange={(e) =>
                  setForm({
                    ...form,
                    estimatedLengthKm: Math.max(10, Number(e.target.value) || 0),
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400">
                0–12 NM Segment (km)
              </label>
              <Input
                type="number"
                min={0}
                max={300}
                disabled={!form.hasShoreEndBMH}
                value={form.hasShoreEndBMH ? form.territorialSea0to12NmKm : 0}
                onChange={(e) =>
                  setForm({
                    ...form,
                    territorialSea0to12NmKm: Math.max(
                      0,
                      Number(e.target.value) || 0
                    ),
                  })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400">
                Repeaters (Units)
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
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400">
                Active Crossings (ICPC)
              </label>
              <Input
                type="number"
                min={0}
                max={40}
                value={form.activeCrossingsCount}
                onChange={(e) =>
                  setForm({
                    ...form,
                    activeCrossingsCount: Math.max(
                      0,
                      Number(e.target.value) || 0
                    ),
                  })
                }
              />
            </div>
          </div>

          {/* 4 Regulatory Switches */}
          <div className="space-y-2.5 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-medium text-slate-200">
                  Shore-End & Beach Manhole (BMH)
                </div>
                <div className="text-[10.5px] text-slate-400">
                  Foreshore lease surrender & bond release gate
                </div>
              </div>
              <Switch
                checked={form.hasShoreEndBMH}
                onCheckedChange={(val) =>
                  setForm({ ...form, hasShoreEndBMH: val })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2">
              <div>
                <div className="font-medium text-slate-200">
                  Submarine Repeaters (Entry A1180)
                </div>
                <div className="text-[10.5px] text-slate-400">
                  BeO / Pb solder Amber PIC & bank guarantee
                </div>
              </div>
              <Switch
                checked={form.hasRepeaters}
                onCheckedChange={(val) =>
                  setForm({
                    ...form,
                    hasRepeaters: val,
                    repeaterCount:
                      val && form.repeaterCount === 0 ? 16 : form.repeaterCount,
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2">
              <div>
                <div className="font-medium text-slate-200">
                  Pre-1995 Coal-Tar Bitumen Armor (A1190)
                </div>
                <div className="text-[10.5px] text-slate-400">
                  PAH &gt;50 mg/kg BaP (LoW 17 04 10* Amber PIC)
                </div>
              </div>
              <Switch
                checked={form.hasCoalTarBitumen}
                onCheckedChange={(val) =>
                  setForm({ ...form, hasCoalTarBitumen: val })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2">
              <div>
                <div className="font-medium text-slate-200">
                  Natura 2000 / Marine Protected Area
                </div>
                <div className="text-[10.5px] text-slate-400">
                  VIncA / HRA / EIN / EOM habitat assessment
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

      {/* RIGHT: Generated Gantt, Financial/Mass-Balance Strip, Authorities & Dossier */}
      <div className="print-area space-y-4 lg:col-span-8">
        {/* Top Summary + Circular Mass-Balance & Basel Guarantee Calculator */}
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
                    {form.originCountry} → ES (CÁDIZ R4)
                  </span>
                  <h2 className="text-base font-bold text-white">
                    {form.campaignName}
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {form.estimatedLengthKm.toLocaleString()} km (
                  {form.hasShoreEndBMH
                    ? `${form.territorialSea0to12NmKm} km 0–12 NM Sovereign`
                    : "0 km Territorial"}{" "}
                  /{" "}
                  {Math.max(
                    0,
                    form.estimatedLengthKm -
                      (form.hasShoreEndBMH ? form.territorialSea0to12NmKm : 0)
                  ).toLocaleString()}{" "}
                  km UNCLOS EEZ/High-Seas) • {form.activeCrossingsCount} ICPC crossings
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 py-2 text-right">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                    Critical Path
                  </div>
                  <div className="font-mono text-xl font-bold text-white">
                    {pack.totalCriticalPathWeeks} Weeks
                  </div>
                  <div className="font-mono text-[10px] text-slate-300">
                    Elli F Spread: {pack.massAndGuarantee.estimatedElliFOpsDays}d
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Engineering & Financial Output Metrics */}
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded border border-slate-800 bg-slate-950/70 p-2.5">
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>Recovery Tonnage</span>
                  <Recycle className="h-3 w-3 text-sky-400" />
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-white">
                  {pack.massAndGuarantee.totalCableTonnes.toLocaleString()} t
                </div>
                <div className="font-mono text-[10px] text-amber-300">
                  {pack.massAndGuarantee.copperTonnes.toLocaleString()} t Cu •{" "}
                  {pack.massAndGuarantee.steelTonnes.toLocaleString()} t Fe
                </div>
              </div>

              <div className="rounded border border-emerald-500/25 bg-emerald-950/15 p-2.5">
                <div className="text-[10px] text-emerald-300">
                  Cádiz R4 Gross Yield
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-emerald-300">
                  {formatEUR(pack.massAndGuarantee.estimatedCadizGrossValueEUR)}
                </div>
                <div className="text-[10px] text-slate-400">
                  Cu + Galv Steel + PE
                </div>
              </div>

              <div className="rounded border border-purple-500/25 bg-purple-950/15 p-2.5">
                <div className="flex items-center justify-between text-[10px] text-purple-300">
                  <span>Basel Aval Guarantee</span>
                  <Scale className="h-3 w-3 text-purple-400" />
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-purple-200">
                  {formatEUR(
                    pack.massAndGuarantee.baselFinancialGuaranteeEUR
                  )}
                </div>
                <div className="font-mono text-[10px] text-slate-400">
                  {pack.massAndGuarantee.amberHazardousTonnes} t Amber (A1180/90)
                </div>
              </div>

              <div className="rounded border border-slate-800 bg-slate-950/70 p-2.5">
                <div className="text-[10px] text-slate-400">
                  Est. Statutory Fees
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-slate-200">
                  {formatEUR(pack.massAndGuarantee.estimatedStatutoryFeesEUR)}
                </div>
                <div className="text-[10px] text-slate-500">
                  Filing & PIC charges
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
                <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" /> Critical Gate
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" /> Parallel Filing
              </span>
            </div>
          </CardHeader>

          <CardContent className="p-4">
            <div className="mb-2 hidden font-mono text-[10px] text-slate-500 sm:grid sm:grid-cols-12 sm:gap-2">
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
                    <div className="pr-2 sm:col-span-5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] text-sky-400">
                          {g.id}
                        </span>
                        <span className="text-xs font-medium text-slate-100">
                          {g.phase}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[10px] text-slate-400">
                        {g.authority}
                      </div>
                    </div>

                    <div className="sm:col-span-7">
                      <div className="relative h-6 w-full overflow-hidden rounded border border-slate-800/90 bg-slate-900">
                        <div
                          style={{
                            left: `${leftPct}%`,
                            width: `${Math.min(100 - leftPct, widthPct)}%`,
                          }}
                          className={cn(
                            "absolute bottom-1 top-1 flex items-center justify-between rounded px-2 font-mono text-[10px] font-semibold text-slate-950",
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
                                ? "text-slate-400 line-through"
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

              <div className="mt-3 rounded-md border border-slate-800 bg-slate-950/80 p-3">
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  <CheckSquare className="h-3.5 w-3.5 text-sky-400" />
                  Exported Desktop Study (DTS) Engineering Skeleton
                </div>
                <ol className="grid list-decimal grid-cols-1 gap-1 pl-4 text-[11px] text-slate-400 sm:grid-cols-2">
                  <li>Turn-Key SPA & Financial Surety Perimeter</li>
                  <li>RPL 12.0 NM Sovereign vs. EEZ Split</li>
                  <li>ICPC ±500 m Active Crossing Cut-Backs</li>
                  <li>Natura 2000, Archaeology & UXO Baseline</li>
                  <li>Basel DIWASS A1180/A1190 vs. B1115 Plan</li>
                  <li>C/S Elli F Spread & Cádiz Customs/SIRA</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
