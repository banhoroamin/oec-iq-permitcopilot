"use client";

import React, { useMemo, useState } from "react";
import {
  ACTIVE_CAMPAIGNS,
  DecommissioningCampaign,
  JURISDICTION_META,
  JurisdictionCode,
  PermitStatus,
  PIPELINE_STAGES,
} from "@/data/regulatoryKB";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatEUR, cn } from "@/lib/utils";
import {
  AlertTriangle,
  Anchor,
  Cable,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Euro,
  FileWarning,
  Filter,
  GitCompareArrows,
  Landmark,
  Layers,
  MapPin,
  Recycle,
  Search,
  ShieldAlert,
  Ship,
  Sparkles,
  Wrench,
} from "lucide-react";

interface PermitsTrackerViewProps {
  onAskCopilot: (prompt: string) => void;
  onGeneratePackForCountry: (
    country: Exclude<JurisdictionCode, "BASEL" | "ICPC_UNCLOS">,
    campaignName: string,
    hasRepeaters: boolean,
    hasNatura2000: boolean,
    repeaterCount: number,
    lengthKm: number
  ) => void;
}

function statusBadgeVariant(status: PermitStatus) {
  switch (status) {
    case "Approved":
      return "approved";
    case "In Review":
      return "review";
    case "Missing EIA":
      return "missing";
    case "Blocked":
      return "blocked";
  }
}

type DrawerTab = "permits" | "rpl" | "crossings" | "circularity";

export function PermitsTrackerView({
  onAskCopilot,
  onGeneratePackForCountry,
}: PermitsTrackerViewProps) {
  const [selectedCountry, setSelectedCountry] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [onlyVesselRisk, setOnlyVesselRisk] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [simulatedSlipDays, setSimulatedSlipDays] = useState<number>(12);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    "CMP-2026-01": true,
    "CMP-2026-02": false,
  });

  // Live operational overrides (allows PM to simulate resolving a permit or electing Phase-1 High-Seas bypass)
  const [resolvedPermitIds, setResolvedPermitIds] = useState<
    Record<string, boolean>
  >({});

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleResolvePermit = (permitId: string) => {
    setResolvedPermitIds((prev) => ({
      ...prev,
      [permitId]: !prev[permitId],
    }));
  };

  // Compute Portfolio KPIs dynamically accounting for resolved permits
  const kpis = useMemo(() => {
    const allPermits = ACTIVE_CAMPAIGNS.flatMap((c) =>
      c.permits.map((p) => ({
        ...p,
        effectiveStatus: resolvedPermitIds[p.id] ? ("Approved" as PermitStatus) : p.status,
        campaign: c,
      }))
    );

    const totalPermits = allPermits.length;
    const approvedPermits = allPermits.filter(
      (p) => p.effectiveStatus === "Approved"
    ).length;

    const totalBondsEUR = ACTIVE_CAMPAIGNS.reduce(
      (sum, c) => sum + c.totalBondEUR,
      0
    );

    const totalCadizScrapValueEUR = ACTIVE_CAMPAIGNS.reduce(
      (sum, c) => sum + c.materialCircularity.estimatedCadizScrapValueEUR,
      0
    );

    const totalCopperTonnes = ACTIVE_CAMPAIGNS.reduce(
      (sum, c) => sum + c.materialCircularity.gradeACopperTonnes,
      0
    );

    const totalAnnualLeaseRentEUR = ACTIVE_CAMPAIGNS.flatMap(
      (c) => c.shoreEndLeases
    ).reduce((sum, l) => sum + l.annualRentEUR, 0);

    const atRiskPermits = allPermits.filter(
      (p) =>
        p.effectiveStatus !== "Approved" &&
        p.campaign.daysUntilElliFWindow < 30
    );

    const atRiskCampaignIds = new Set(atRiskPermits.map((p) => p.campaign.id));

    const zeeList: Exclude<JurisdictionCode, "BASEL" | "ICPC_UNCLOS">[] = [
      "ES",
      "FR",
      "GR",
      "IT",
      "UK",
    ];
    const avgAcrossZEE = Math.round(
      zeeList.reduce(
        (acc, code) => acc + JURISDICTION_META[code].avgApprovalDays,
        0
      ) / zeeList.length
    );

    return {
      totalPermits,
      approvedPermits,
      totalBondsEUR,
      totalCadizScrapValueEUR,
      totalCopperTonnes,
      totalAnnualLeaseRentEUR,
      atRiskPermitsCount: atRiskPermits.length,
      atRiskCampaignsCount: atRiskCampaignIds.size,
      avgAcrossZEE,
      zeeBreakdown: zeeList.map((code) => ({
        code,
        days: JURISDICTION_META[code].avgApprovalDays,
        badgeClass: JURISDICTION_META[code].badgeClass,
      })),
    };
  }, [resolvedPermitIds]);

  const filteredCampaigns = useMemo(() => {
    return ACTIVE_CAMPAIGNS.filter((c) => {
      const effectivePermits = c.permits.map((p) =>
        resolvedPermitIds[p.id] ? { ...p, status: "Approved" as PermitStatus } : p
      );
      const hasUnapproved = effectivePermits.some(
        (p) => p.status !== "Approved"
      );
      const effectiveOverall: PermitStatus = !hasUnapproved
        ? "Approved"
        : c.overallStatus;

      if (selectedCountry !== "ALL") {
        const matchesCountry =
          c.countries.includes(
            selectedCountry as Exclude<JurisdictionCode, "BASEL" | "ICPC_UNCLOS">
          ) || effectivePermits.some((p) => p.jurisdiction === selectedCountry);
        if (!matchesCountry) return false;
      }

      if (selectedStatus !== "ALL") {
        const matchesStatus =
          effectiveOverall === selectedStatus ||
          effectivePermits.some((p) => p.status === selectedStatus);
        if (!matchesStatus) return false;
      }

      if (
        onlyVesselRisk &&
        !(c.daysUntilElliFWindow < 30 && effectiveOverall !== "Approved")
      ) {
        return false;
      }

      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const hay = [
          c.id,
          c.spaContractRef,
          c.cableSystemName,
          c.manufacturerVintage,
          c.codeName,
          c.routeSummary,
          c.formerOwner,
          ...c.permits.map((p) => `${p.name} ${p.authority} ${p.dossierRef}`),
          ...c.shoreEndLeases.map(
            (l) => `${l.landingPoint} ${l.beachManholeId} ${l.concessionRef}`
          ),
          ...c.activeCrossings.map((x) => `${x.intersectedAssetName} ${x.assetOwner}`),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [
    selectedCountry,
    selectedStatus,
    onlyVesselRisk,
    searchQuery,
    resolvedPermitIds,
  ]);

  const countriesFilter: { code: string; label: string }[] = [
    { code: "ALL", label: "All Jurisdictions" },
    { code: "ES", label: "Spain (ES)" },
    { code: "IT", label: "Italy (IT)" },
    { code: "FR", label: "France (FR)" },
    { code: "UK", label: "United Kingdom (UK)" },
    { code: "GR", label: "Greece (GR)" },
    { code: "BASEL", label: "Basel PIC" },
  ];

  const statusesFilter: { code: string; label: string }[] = [
    { code: "ALL", label: "All Statuses" },
    { code: "Blocked", label: "Blocked" },
    { code: "Missing EIA", label: "Missing EIA" },
    { code: "In Review", label: "In Review" },
    { code: "Approved", label: "Approved" },
  ];

  const demurrageExposureEUR =
    simulatedSlipDays * 36500 * Math.max(1, kpis.atRiskCampaignsCount > 0 ? 1 : 0);

  return (
    <div className="space-y-4">
      {/* C/S Elli F Interactive Standby & Demurrage Stress-Tester */}
      <div className="rounded-lg border border-rose-500/30 bg-gradient-to-r from-rose-950/35 via-slate-900/90 to-slate-900/90 p-3.5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-md border border-rose-500/30 bg-rose-500/15 p-2 text-rose-400">
              <Ship className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-300">
                  C/S Elli F — Dispatch & Demurrage Risk Desk
                </span>
                <span className="rounded border border-rose-500/30 bg-rose-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-rose-200">
                  Charter Standby: €36,500 / day
                </span>
                <span className="rounded border border-slate-700 bg-slate-800/90 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                  Next Berth Departure: Cádiz APBC → Jan 8, 2027
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-300">
                <strong className="text-white">
                  {kpis.atRiskCampaignsCount} campaign(s)
                </strong>{" "}
                within <span className="font-mono text-rose-300">&lt;30d</span>{" "}
                mobilization gate ({kpis.atRiskPermitsCount} unresolved permits).
                Click any campaign below to inspect{" "}
                <strong className="text-sky-300">
                  0–12 NM vs. High-Seas Split-Ops Mitigations
                </strong>{" "}
                or simulate permit clearance.
              </p>
            </div>
          </div>

          {/* Interactive Slippage Simulator + Filter */}
          <div className="flex flex-wrap items-center gap-3 rounded-md border border-slate-800 bg-slate-950/75 px-3 py-2">
            <div className="space-y-0.5">
              <div className="flex items-center justify-between gap-3 text-[10px] text-slate-400">
                <span>Admin Delay Stress-Test:</span>
                <span className="font-mono font-semibold text-white">
                  +{simulatedSlipDays} days slip
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={45}
                value={simulatedSlipDays}
                onChange={(e) => setSimulatedSlipDays(Number(e.target.value))}
                className="h-1.5 w-36 cursor-pointer accent-rose-500"
              />
            </div>

            <div className="border-l border-slate-800 pl-3 text-right">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Standby Burn Impact
              </div>
              <div className="font-mono text-sm font-bold text-rose-400">
                {formatEUR(demurrageExposureEUR)}
              </div>
            </div>

            <Button
              variant={onlyVesselRisk ? "destructive" : "outline"}
              size="sm"
              onClick={() => setOnlyVesselRisk(!onlyVesselRisk)}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {onlyVesselRisk ? "Showing <30d Only" : "Isolate <30d"}
            </Button>
          </div>
        </div>
      </div>

      {/* 5 High-Density KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="border-slate-800/90 bg-slate-900/70">
          <CardHeader className="flex flex-row items-center justify-between p-3.5 pb-1.5">
            <CardTitle className="text-[11px] font-medium text-slate-400">
              Active Permits & PICs
            </CardTitle>
            <Anchor className="h-3.5 w-3.5 text-sky-400" />
          </CardHeader>
          <CardContent className="p-3.5 pt-0">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-white">
                {kpis.totalPermits}
              </span>
              <span className="font-mono text-xs font-semibold text-emerald-400">
                {kpis.approvedPermits} Cleared
              </span>
            </div>
            <div className="mt-1.5 text-[11px] text-slate-400">
              5,855 km • 106 repeaters • 11 crossings
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-800/90 bg-slate-900/70">
          <CardHeader className="flex flex-row items-center justify-between p-3.5 pb-1.5">
            <CardTitle className="text-[11px] font-medium text-slate-400">
              Assumed Bonds & Sureties
            </CardTitle>
            <Euro className="h-3.5 w-3.5 text-amber-400" />
          </CardHeader>
          <CardContent className="p-3.5 pt-0">
            <div className="font-mono text-2xl font-bold text-white">
              {formatEUR(kpis.totalBondsEUR)}
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
              <span>13 BMH Leases</span>
              <span className="font-mono text-amber-300">
                {formatEUR(kpis.totalAnnualLeaseRentEUR)}/yr
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-rose-500/30 bg-slate-900/80">
          <CardHeader className="flex flex-row items-center justify-between p-3.5 pb-1.5">
            <CardTitle className="text-[11px] font-medium text-rose-300">
              Permits Blocking Elli F (&lt;30d)
            </CardTitle>
            <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
          </CardHeader>
          <CardContent className="p-3.5 pt-0">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-rose-400">
                {kpis.atRiskPermitsCount}
              </span>
              <span className="text-xs text-rose-300/90">
                across {kpis.atRiskCampaignsCount} systems
              </span>
            </div>
            <div className="mt-1.5 text-[11px] text-slate-400">
              IT VIncA • Basel A1180 • GR EUA • UK MMO
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-800/90 bg-slate-900/70">
          <CardHeader className="flex flex-row items-center justify-between p-3.5 pb-1.5">
            <CardTitle className="text-[11px] font-medium text-slate-400">
              Avg. Approval Lead by EEZ
            </CardTitle>
            <Clock className="h-3.5 w-3.5 text-teal-400" />
          </CardHeader>
          <CardContent className="p-3.5 pt-0">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-white">
                {kpis.avgAcrossZEE}d
              </span>
              <span className="text-[11px] text-slate-400">5-EEZ mean</span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {kpis.zeeBreakdown.map((z) => (
                <span
                  key={z.code}
                  className={cn(
                    "rounded border px-1 py-0.2 font-mono text-[9px]",
                    z.badgeClass
                  )}
                >
                  {z.code}:{z.days}d
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/25 bg-slate-900/70">
          <CardHeader className="flex flex-row items-center justify-between p-3.5 pb-1.5">
            <CardTitle className="text-[11px] font-medium text-emerald-300">
              Cádiz R4 Circular Recovery
            </CardTitle>
            <Recycle className="h-3.5 w-3.5 text-emerald-400" />
          </CardHeader>
          <CardContent className="p-3.5 pt-0">
            <div className="font-mono text-2xl font-bold text-emerald-300">
              €{(kpis.totalCadizScrapValueEUR / 1_000_000).toFixed(1)}M
            </div>
            <div className="mt-1.5 text-[11px] text-slate-400">
              <span className="font-mono text-slate-200">
                {kpis.totalCopperTonnes.toLocaleString()} t
              </span>{" "}
              Cu • 20,720 t total mass
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="border-slate-800/90 bg-slate-900/50">
        <CardContent className="p-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                <Filter className="h-3 w-3" /> EEZ:
              </span>
              {countriesFilter.map((cf) => (
                <button
                  key={cf.code}
                  onClick={() => setSelectedCountry(cf.code)}
                  className={cn(
                    "rounded px-2 py-1 text-xs font-medium transition-colors",
                    selectedCountry === cf.code
                      ? "bg-sky-500 text-slate-950 font-semibold"
                      : "bg-slate-800/70 text-slate-300 hover:bg-slate-800"
                  )}
                >
                  {cf.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-md border border-slate-800 bg-slate-950/60 p-0.5">
                {statusesFilter.map((sf) => (
                  <button
                    key={sf.code}
                    onClick={() => setSelectedStatus(sf.code)}
                    className={cn(
                      "rounded px-2 py-1 text-[11px] font-medium transition-colors",
                      selectedStatus === sf.code
                        ? "bg-slate-800 text-white"
                        : "text-slate-400 hover:text-slate-200"
                    )}
                  >
                    {sf.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-60">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
                <Input
                  placeholder="Search cable, dossier ID, HVDC crossing..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Campaigns & Permits Matrix Table */}
      <div className="overflow-hidden rounded-lg border border-slate-800/90 bg-slate-900/65">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/70 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pl-4 pr-2 font-medium">
                  System, Vintage & SPA Perimeter
                </th>
                <th className="px-3 py-2.5 font-medium">EEZ & Waste Class</th>
                <th className="px-3 py-2.5 font-medium">
                  Decommissioning Pipeline (5 Gates)
                </th>
                <th className="px-3 py-2.5 font-medium">Bonds vs. Cádiz Value</th>
                <th className="px-3 py-2.5 font-medium">C/S Elli F Window</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="py-2.5 pl-2 pr-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredCampaigns.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-xs text-slate-400"
                  >
                    No campaigns match the active jurisdiction or status filters.
                  </td>
                </tr>
              ) : (
                filteredCampaigns.map((camp) => (
                  <CampaignMatrixRow
                    key={camp.id}
                    campaign={camp}
                    expanded={!!expandedIds[camp.id]}
                    resolvedPermitIds={resolvedPermitIds}
                    onToggleResolvePermit={toggleResolvePermit}
                    onToggle={() => toggleExpand(camp.id)}
                    onAskCopilot={onAskCopilot}
                    onGeneratePack={() =>
                      onGeneratePackForCountry(
                        camp.countries[0],
                        camp.cableSystemName,
                        camp.repeaterCount > 0,
                        camp.natura2000Overlap,
                        camp.repeaterCount,
                        camp.lengthKm
                      )
                    }
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function CampaignMatrixRow({
  campaign,
  expanded,
  resolvedPermitIds,
  onToggleResolvePermit,
  onToggle,
  onAskCopilot,
  onGeneratePack,
}: {
  campaign: DecommissioningCampaign;
  expanded: boolean;
  resolvedPermitIds: Record<string, boolean>;
  onToggleResolvePermit: (permitId: string) => void;
  onToggle: () => void;
  onAskCopilot: (prompt: string) => void;
  onGeneratePack: () => void;
}) {
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("permits");

  const effectivePermits = campaign.permits.map((p) =>
    resolvedPermitIds[p.id] ? { ...p, status: "Approved" as PermitStatus } : p
  );
  const allApproved = effectivePermits.every((p) => p.status === "Approved");
  const effectiveStatus: PermitStatus = allApproved
    ? "Approved"
    : campaign.overallStatus;
  const effectiveStageIndex = allApproved ? 5 : campaign.stageIndex;
  const effectiveStage = allApproved ? "Ready for Elli F" : campaign.currentStage;

  const isVesselRisk =
    campaign.daysUntilElliFWindow < 30 && effectiveStatus !== "Approved";

  return (
    <>
      <tr
        onClick={onToggle}
        className={cn(
          "cursor-pointer transition-colors hover:bg-slate-800/40",
          isVesselRisk && "bg-rose-950/15"
        )}
      >
        <td className="py-3 pl-4 pr-2 align-top">
          <div className="flex items-start gap-2">
            <button
              type="button"
              className="mt-0.5 rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Expand campaign engineering dossier"
            >
              {expanded ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] text-sky-400">
                  {campaign.id}
                </span>
                <span className="font-semibold text-slate-100">
                  {campaign.cableSystemName}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-slate-300">
                {campaign.routeSummary}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-500">
                <span>{campaign.manufacturerVintage}</span>
                <span>•</span>
                <span className="font-mono text-slate-400">
                  {campaign.lengthKm.toLocaleString()} km
                </span>
                <span>•</span>
                <span>{campaign.activeCrossings.length} live crossings</span>
              </div>
            </div>
          </div>
        </td>

        <td className="px-3 py-3 align-top">
          <div className="flex flex-wrap gap-1">
            {campaign.countries.map((code) => (
              <span
                key={code}
                className={cn(
                  "rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                  JURISDICTION_META[code].badgeClass
                )}
              >
                {code}
              </span>
            ))}
            {campaign.hasHazardousRepeaters && (
              <span
                className={cn(
                  "rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                  JURISDICTION_META.BASEL.badgeClass
                )}
              >
                A1180 ({campaign.repeaterCount})
              </span>
            )}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {campaign.natura2000Overlap && (
              <span className="rounded border border-emerald-500/25 bg-emerald-950/60 px-1.5 py-0.5 text-[9px] text-emerald-300">
                Natura 2000
              </span>
            )}
            {campaign.bitumenCoalTarRisk.startsWith("Elevated") && (
              <span className="rounded border border-orange-500/35 bg-orange-950/60 px-1.5 py-0.5 font-mono text-[9px] text-orange-300">
                A1190 Bitumen PAH
              </span>
            )}
          </div>
        </td>

        {/* 5-Stage Pipeline Progress Bar */}
        <td className="px-3 py-3 align-top min-w-[255px]">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-slate-200">{effectiveStage}</span>
            <span className="font-mono text-[10px] text-slate-400">
              Gate {effectiveStageIndex}/5
            </span>
          </div>
          <div className="mt-1.5 grid grid-cols-5 gap-1">
            {PIPELINE_STAGES.map((stage, idx) => {
              const stepNum = idx + 1;
              const isCompleted =
                stepNum < effectiveStageIndex || effectiveStageIndex === 5;
              const isCurrent =
                stepNum === effectiveStageIndex && effectiveStageIndex < 5;
              let barColor = "bg-slate-800";
              if (isCompleted) {
                barColor = "bg-emerald-500";
              } else if (isCurrent) {
                barColor =
                  effectiveStatus === "Blocked"
                    ? "bg-rose-500"
                    : effectiveStatus === "Missing EIA"
                    ? "bg-orange-400"
                    : "bg-sky-400";
              }
              return (
                <div key={stage} className="space-y-1">
                  <div className={cn("h-1.5 w-full rounded-full", barColor)} />
                  <div
                    className={cn(
                      "truncate text-[9px]",
                      stepNum === effectiveStageIndex
                        ? "font-semibold text-slate-200"
                        : "text-slate-500"
                    )}
                    title={stage}
                  >
                    {stage
                      .replace(" Notification", "")
                      .replace(" for Elli F", "")}
                  </div>
                </div>
              );
            })}
          </div>
        </td>

        <td className="px-3 py-3 align-top">
          <div className="font-mono text-xs font-semibold text-amber-300">
            {formatEUR(campaign.totalBondEUR)} bond
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-emerald-400">
            +€
            {(
              campaign.materialCircularity.estimatedCadizScrapValueEUR /
              1_000_000
            ).toFixed(2)}
            M R4 yield
          </div>
        </td>

        <td className="px-3 py-3 align-top">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "font-mono text-xs font-semibold",
                isVesselRisk ? "text-rose-400" : "text-slate-200"
              )}
            >
              {campaign.daysUntilElliFWindow}d
            </span>
            {isVesselRisk && (
              <span className="inline-flex items-center gap-0.5 rounded border border-rose-500/30 bg-rose-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-rose-300">
                <AlertTriangle className="h-2.5 w-2.5" /> DELAY RISK
              </span>
            )}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-slate-400">
            {campaign.elliFMobilizationDate} ({campaign.elliFOperationalDays}d ops)
          </div>
        </td>

        <td className="px-3 py-3 align-top">
          <Badge variant={statusBadgeVariant(effectiveStatus)}>
            {effectiveStatus}
          </Badge>
        </td>

        <td
          className="py-3 pl-2 pr-4 text-right align-top"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-end gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                onAskCopilot(
                  `Audit ${campaign.cableSystemName} (${campaign.id}, ${campaign.routeSummary}): what exact regulatory approvals, 12 NM vs High-Seas Basel rules for ${campaign.repeaterCount} repeaters, and shore-end bond release steps are required before C/S Elli F mobilizes in ${campaign.daysUntilElliFWindow} days?`
                )
              }
            >
              <Sparkles className="h-3 w-3 text-sky-400" />
              AI Audit
            </Button>
            <Button variant="ghost" size="sm" onClick={onGeneratePack}>
              Pack
            </Button>
          </div>
        </td>
      </tr>

      {/* Deep 4-Tab Engineering & Legal Sub-Drawer */}
      {expanded && (
        <tr className="bg-slate-950/80">
          <td colSpan={7} className="px-5 py-4">
            {campaign.criticalAlert && !allApproved && (
              <div className="mb-3 flex items-start justify-between gap-3 rounded border border-rose-500/30 bg-rose-950/35 px-3 py-2 text-xs text-rose-200">
                <div className="flex items-start gap-2">
                  <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{campaign.criticalAlert}</span>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-rose-300">
                  SPA: {campaign.spaContractRef}
                </span>
              </div>
            )}

            {/* Sub-navigation inside Expanded Campaign Dossier */}
            <div
              className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setDrawerTab("permits")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors",
                    drawerTab === "permits"
                      ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                      : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
                  )}
                >
                  <Landmark className="h-3.5 w-3.5" />
                  1. Permits & Shore-End Bonds ({campaign.permits.length} /{" "}
                  {campaign.shoreEndLeases.length} BMHs)
                </button>

                <button
                  type="button"
                  onClick={() => setDrawerTab("rpl")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors",
                    drawerTab === "rpl"
                      ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                      : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
                  )}
                >
                  <Layers className="h-3.5 w-3.5" />
                  2. Route Position List (RPL) & Bathymetry ({campaign.kpSegments.length} Zones)
                </button>

                <button
                  type="button"
                  onClick={() => setDrawerTab("crossings")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors",
                    drawerTab === "crossings"
                      ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                      : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
                  )}
                >
                  <GitCompareArrows className="h-3.5 w-3.5" />
                  3. ICPC Active Crossings ({campaign.activeCrossings.length})
                </button>

                <button
                  type="button"
                  onClick={() => setDrawerTab("circularity")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors",
                    drawerTab === "circularity"
                      ? "bg-sky-500/20 text-sky-300 border border-sky-500/40"
                      : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
                  )}
                >
                  <Recycle className="h-3.5 w-3.5" />
                  4. Cádiz R4 Mass-Balance & Basel BOM
                </button>
              </div>
            </div>

            {/* TAB 1: PERMITS & SHORE-END LEASES */}
            {drawerTab === "permits" && (
              <div
                className="grid grid-cols-1 gap-4 lg:grid-cols-12"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="lg:col-span-7 space-y-2">
                  {campaign.permits.map((p) => {
                    const isSimulatedResolved = !!resolvedPermitIds[p.id];
                    const currentStatus: PermitStatus = isSimulatedResolved
                      ? "Approved"
                      : p.status;
                    return (
                      <div
                        key={p.id}
                        className="rounded-md border border-slate-800/90 bg-slate-900/75 p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                                JURISDICTION_META[p.jurisdiction].badgeClass
                              )}
                            >
                              {p.jurisdiction}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {p.dossierRef}
                            </span>
                            <span className="font-semibold text-slate-100">
                              {p.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {p.status !== "Approved" && (
                              <button
                                type="button"
                                onClick={() => onToggleResolvePermit(p.id)}
                                className={cn(
                                  "rounded border px-2 py-0.5 text-[10px] font-medium transition-colors",
                                  isSimulatedResolved
                                    ? "border-slate-700 bg-slate-800 text-slate-300"
                                    : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                                )}
                              >
                                {isSimulatedResolved
                                  ? "Undo Clearance Sim"
                                  : "Simulate Clearance"}
                              </button>
                            )}
                            <Badge variant={statusBadgeVariant(currentStatus)}>
                              {currentStatus === "Approved" && (
                                <CheckCircle2 className="mr-1 h-3 w-3" />
                              )}
                              {currentStatus}
                            </Badge>
                          </div>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                          <span>
                            {p.authority} ({p.caseOfficerDept})
                          </span>
                          <span>•</span>
                          <span className="font-mono text-[10px]">
                            Filed {p.submittedDate} → Target {p.targetApprovalDate} (
                            {p.estimatedLeadDays}d) • Fee {formatEUR(p.statutoryFeeEUR)}
                          </span>
                        </div>

                        {p.blockingReason && !isSimulatedResolved && (
                          <div className="mt-2 space-y-1.5 rounded border border-amber-500/25 bg-amber-950/25 p-2 text-[11px]">
                            <div className="text-amber-200">
                              <strong>Bottleneck:</strong> {p.blockingReason}
                            </div>
                            {p.unblockActionPlan && (
                              <div className="flex items-start gap-1.5 text-sky-200/95 border-t border-amber-500/20 pt-1.5">
                                <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                                <span>
                                  <strong>Unblock Engineering Playbook:</strong>{" "}
                                  {p.unblockActionPlan}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="lg:col-span-5 space-y-2">
                  {campaign.shoreEndLeases.map((lease) => (
                    <div
                      key={lease.beachManholeId}
                      className="rounded-md border border-slate-800/90 bg-slate-900/75 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-sky-400" />
                          <span className="font-semibold text-slate-100">
                            {lease.landingPoint}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-bold text-amber-300">
                          {formatEUR(lease.bondHeldEUR)}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-400">
                        <span>{lease.beachManholeId}</span>
                        <span>•</span>
                        <span>{lease.concessionRef}</span>
                        <span>•</span>
                        <span>{lease.coordinates}</span>
                      </div>

                      <div className="mt-1.5 text-[11px] text-slate-300">
                        {lease.landlordAuthority} •{" "}
                        <span className="text-slate-400">
                          {lease.bondInstrument}
                        </span>
                      </div>

                      <div className="mt-1.5 rounded bg-slate-950/70 p-2 text-[10px] text-slate-300 border border-slate-800">
                        <strong>Bond Release Trigger:</strong>{" "}
                        {lease.releaseCondition}
                      </div>

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                        <span className="font-mono text-slate-400">
                          Rent: {formatEUR(lease.annualRentEUR)}/yr • Bore:{" "}
                          {lease.ductLengthMeters}m • 0–12NM:{" "}
                          {lease.seabed0to12NmKm} km
                        </span>
                        <span className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-slate-200">
                          {lease.leaseStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: RPL KP SEGMENTS & BATHYMETRY */}
            {drawerTab === "rpl" && (
              <div
                className="overflow-x-auto rounded border border-slate-800 bg-slate-900/75"
                onClick={(e) => e.stopPropagation()}
              >
                <table className="w-full text-left text-[11px]">
                  <thead className="border-b border-slate-800 bg-slate-950 text-[10px] uppercase text-slate-400">
                    <tr>
                      <th className="p-2.5">KP Segment</th>
                      <th className="p-2.5">Maritime Legal Zone</th>
                      <th className="p-2.5">Bathymetry</th>
                      <th className="p-2.5">Armor & Burial</th>
                      <th className="p-2.5">Repeaters</th>
                      <th className="p-2.5">Environmental / Legal Constraint</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {campaign.kpSegments.map((seg) => (
                      <tr key={seg.segmentId}>
                        <td className="p-2.5 font-mono font-semibold text-sky-300">
                          {seg.kpRange}
                        </td>
                        <td className="p-2.5">
                          <span
                            className={cn(
                              "mr-1.5 rounded border px-1.5 py-0.5 font-mono text-[9px]",
                              JURISDICTION_META[seg.jurisdiction].badgeClass
                            )}
                          >
                            {JURISDICTION_META[seg.jurisdiction].short}
                          </span>
                          <span className="text-slate-200">{seg.zoneType}</span>
                        </td>
                        <td className="p-2.5 font-mono text-slate-300">
                          {seg.depthRangeMeters}
                        </td>
                        <td className="p-2.5 text-slate-300">
                          <div>{seg.cableArmorType}</div>
                          <div className="text-[10px] text-slate-400">
                            {seg.burialMethod} • {seg.seabedSubstrate}
                          </div>
                        </td>
                        <td className="p-2.5 font-mono text-amber-300">
                          {seg.repeatersInSegment} units
                        </td>
                        <td className="p-2.5 text-slate-300">
                          {seg.environmentalConstraint}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 3: ICPC ACTIVE CROSSINGS */}
            {drawerTab === "crossings" && (
              <div
                className="grid grid-cols-1 gap-2.5 md:grid-cols-2"
                onClick={(e) => e.stopPropagation()}
              >
                {campaign.activeCrossings.map((x) => (
                  <div
                    key={x.crossingId}
                    className="rounded-md border border-slate-800 bg-slate-900/75 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Cable className="h-3.5 w-3.5 text-amber-400" />
                        <span className="font-semibold text-white">
                          {x.intersectedAssetName}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-sky-300">
                        KP {x.kpLocation}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                      {x.assetType} • Owner:{" "}
                      <strong className="text-slate-200">{x.assetOwner}</strong>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 font-mono text-[10px]",
                          x.positionRelativeToOEC.startsWith("Over-crossing")
                            ? "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                            : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                        )}
                      >
                        {x.positionRelativeToOEC} — Cut-Back ±
                        {x.cutBackBufferMeters}m
                      </span>
                      <span className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] text-slate-200">
                        {x.noticeStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: CADIZ R4 CIRCULARITY & BASEL MASS BALANCE */}
            {drawerTab === "circularity" && (
              <div
                className="grid grid-cols-1 gap-3 lg:grid-cols-12"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:col-span-7">
                  <div className="rounded border border-slate-800 bg-slate-900/75 p-2.5">
                    <div className="text-[10px] text-slate-400">
                      Total Recovery Mass
                    </div>
                    <div className="mt-1 font-mono text-base font-bold text-white">
                      {campaign.materialCircularity.totalEstimatedMassTonnes.toLocaleString()}{" "}
                      t
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Cádiz Weighbridge Target
                    </div>
                  </div>

                  <div className="rounded border border-amber-500/25 bg-slate-900/75 p-2.5">
                    <div className="text-[10px] text-amber-300">
                      Cathode Copper (Cu)
                    </div>
                    <div className="mt-1 font-mono text-base font-bold text-amber-300">
                      {campaign.materialCircularity.gradeACopperTonnes.toLocaleString()}{" "}
                      t
                    </div>
                    <div className="text-[10px] text-slate-400">
                      R4 Granulation Output
                    </div>
                  </div>

                  <div className="rounded border border-slate-800 bg-slate-900/75 p-2.5">
                    <div className="text-[10px] text-slate-400">
                      Galvanized Steel + PE
                    </div>
                    <div className="mt-1 font-mono text-base font-bold text-slate-200">
                      {(
                        campaign.materialCircularity.galvanizedArmorSteelTonnes +
                        campaign.materialCircularity.ldpeHdpePolymerTonnes
                      ).toLocaleString()}{" "}
                      t
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {campaign.materialCircularity.galvanizedArmorSteelTonnes}t
                      Fe / {campaign.materialCircularity.ldpeHdpePolymerTonnes}t
                      PE
                    </div>
                  </div>

                  <div className="rounded border border-emerald-500/30 bg-emerald-950/20 p-2.5">
                    <div className="text-[10px] text-emerald-300">
                      Gross Cádiz R4 Value
                    </div>
                    <div className="mt-1 font-mono text-base font-bold text-emerald-300">
                      {formatEUR(
                        campaign.materialCircularity.estimatedCadizScrapValueEUR
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Basel Aval:{" "}
                      {formatEUR(
                        campaign.materialCircularity.baselGuaranteeRequiredEUR
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded border border-purple-500/25 bg-purple-950/15 p-3 text-xs text-slate-200 lg:col-span-5">
                  <div className="font-semibold text-purple-300">
                    Basel Hazardous Fraction & Repeater BOM Screening (
                    {campaign.materialCircularity.repeaterAssembliesMassTonnes} t
                    A1180 +{" "}
                    {campaign.materialCircularity.leadSheathOrHazardousTonnes} t
                    Pb/PAH)
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                    {campaign.materialCircularity.repeaterChemistryNote}
                  </p>
                </div>
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}
