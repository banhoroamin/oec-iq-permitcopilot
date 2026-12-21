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
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Euro,
  FileWarning,
  Filter,
  Landmark,
  MapPin,
  Search,
  ShieldAlert,
  Ship,
  Sparkles,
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

export function PermitsTrackerView({
  onAskCopilot,
  onGeneratePackForCountry,
}: PermitsTrackerViewProps) {
  const [selectedCountry, setSelectedCountry] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [onlyVesselRisk, setOnlyVesselRisk] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    "CMP-2026-01": true,
    "CMP-2026-02": true,
  });

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Compute Portfolio KPIs
  const kpis = useMemo(() => {
    const allPermits = ACTIVE_CAMPAIGNS.flatMap((c) =>
      c.permits.map((p) => ({
        ...p,
        campaign: c,
      }))
    );

    const totalPermits = allPermits.length;
    const approvedPermits = allPermits.filter(
      (p) => p.status === "Approved"
    ).length;

    const totalBondsEUR = ACTIVE_CAMPAIGNS.reduce(
      (sum, c) => sum + c.totalBondEUR,
      0
    );

    const totalAnnualLeaseRentEUR = ACTIVE_CAMPAIGNS.flatMap(
      (c) => c.shoreEndLeases
    ).reduce((sum, l) => sum + l.annualRentEUR, 0);

    const atRiskPermits = allPermits.filter(
      (p) =>
        p.status !== "Approved" && p.campaign.daysUntilElliFWindow < 30
    );

    const atRiskCampaignsCount = ACTIVE_CAMPAIGNS.filter(
      (c) => c.daysUntilElliFWindow < 30 && c.overallStatus !== "Approved"
    ).length;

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
      totalAnnualLeaseRentEUR,
      atRiskPermitsCount: atRiskPermits.length,
      atRiskCampaignsCount,
      avgAcrossZEE,
      zeeBreakdown: zeeList.map((code) => ({
        code,
        days: JURISDICTION_META[code].avgApprovalDays,
        badgeClass: JURISDICTION_META[code].badgeClass,
      })),
    };
  }, []);

  // Filtered Campaigns
  const filteredCampaigns = useMemo(() => {
    return ACTIVE_CAMPAIGNS.filter((c) => {
      if (selectedCountry !== "ALL") {
        const matchesCountry =
          c.countries.includes(
            selectedCountry as Exclude<JurisdictionCode, "BASEL" | "ICPC_UNCLOS">
          ) || c.permits.some((p) => p.jurisdiction === selectedCountry);
        if (!matchesCountry) return false;
      }

      if (selectedStatus !== "ALL") {
        const matchesStatus =
          c.overallStatus === selectedStatus ||
          c.permits.some((p) => p.status === selectedStatus);
        if (!matchesStatus) return false;
      }

      if (onlyVesselRisk && !(c.daysUntilElliFWindow < 30 && c.overallStatus !== "Approved")) {
        return false;
      }

      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const hay = [
          c.id,
          c.cableSystemName,
          c.codeName,
          c.routeSummary,
          c.formerOwner,
          ...c.permits.map((p) => `${p.name} ${p.authority}`),
          ...c.shoreEndLeases.map((l) => `${l.landingPoint} ${l.beachManholeId}`),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [selectedCountry, selectedStatus, onlyVesselRisk, searchQuery]);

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

  return (
    <div className="space-y-5">
      {/* Critical Standby Banner */}
      <div className="flex flex-col gap-3 rounded-lg border border-rose-500/30 bg-rose-950/25 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-md bg-rose-500/20 p-1.5 text-rose-400">
            <Ship className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                C/S Elli F — Vessel Delay Risk Monitor
              </span>
              <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-rose-200">
                Standby Burn: €36,500 / day
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-300">
              <strong className="text-white">3 active campaigns</strong> have mobilization windows{" "}
              <span className="font-mono text-rose-300">&lt;30 days</span> with unresolved permits:{" "}
              <span className="font-medium text-rose-200">MED-LINK III (19d, Blocked Basel PIC)</span>,{" "}
              <span className="font-medium text-amber-200">AEGEAN-CROWN (25d, Missing Greek EOM/EUA)</span>, and{" "}
              <span className="font-medium text-amber-200">CELTIC-WAVE 1 (27d, UK MMO HRA Review)</span>.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant={onlyVesselRisk ? "destructive" : "outline"}
            size="sm"
            onClick={() => setOnlyVesselRisk(!onlyVesselRisk)}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            {onlyVesselRisk ? "Showing <30d Risks Only" : "Isolate <30d Risks"}
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-slate-800/90 bg-slate-900/70">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-400">
              Active Maritime & Basel Permits
            </CardTitle>
            <Anchor className="h-4 w-4 text-sky-400" />
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-white">
                {kpis.totalPermits}
              </span>
              <span className="text-xs text-emerald-400">
                {kpis.approvedPermits} Approved
              </span>
              <span className="text-xs text-slate-500">
                 across {ACTIVE_CAMPAIGNS.length} systems
              </span>
            </div>
            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-400">
              <span>5,855 km subsea cable</span>
              <span>•</span>
              <span className="font-mono text-slate-300">106 repeaters</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-800/90 bg-slate-900/70">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-400">
              Assumed Financial Bonds & Guarantees
            </CardTitle>
            <Euro className="h-4 w-4 text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-white">
                {formatEUR(kpis.totalBondsEUR)}
              </span>
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
              <span>13 Shore-End Leases (BMH)</span>
              <span className="font-mono text-amber-300">
                {formatEUR(kpis.totalAnnualLeaseRentEUR)}/yr rent
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-rose-500/30 bg-slate-900/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-rose-300">
              Permits Blocking C/S Elli F (&lt;30 Days)
            </CardTitle>
            <ShieldAlert className="h-4 w-4 text-rose-400" />
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-rose-400">
                {kpis.atRiskPermitsCount}
              </span>
              <span className="text-xs text-rose-300/90">
                critical permits ({kpis.atRiskCampaignsCount} campaigns)
              </span>
            </div>
            <div className="mt-2.5 text-[11px] text-slate-400">
              10-day delay exposure:{" "}
              <span className="font-mono font-semibold text-rose-300">
                €365,000
              </span>{" "}
              demurrage
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-800/90 bg-slate-900/70">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-slate-400">
              Avg. Approval Lead Time by EEZ
            </CardTitle>
            <Clock className="h-4 w-4 text-teal-400" />
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-white">
                {kpis.avgAcrossZEE}d
              </span>
              <span className="text-xs text-slate-400">weighted EEZ mean</span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1">
              {kpis.zeeBreakdown.map((z) => (
                <span
                  key={z.code}
                  className={cn(
                    "rounded border px-1.5 py-0.5 font-mono text-[10px]",
                    z.badgeClass
                  )}
                >
                  {z.code} {z.days}d
                </span>
              ))}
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

              <div className="relative w-full sm:w-56">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
                <Input
                  placeholder="Search cable, BMH, authority..."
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
                <th className="py-2.5 pl-4 pr-2 font-medium">Campaign & Route</th>
                <th className="px-3 py-2.5 font-medium">EEZ / Scope</th>
                <th className="px-3 py-2.5 font-medium">
                  Decommissioning Pipeline (5 Gates)
                </th>
                <th className="px-3 py-2.5 font-medium">Assumed Bonds</th>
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
  onToggle,
  onAskCopilot,
  onGeneratePack,
}: {
  campaign: DecommissioningCampaign;
  expanded: boolean;
  onToggle: () => void;
  onAskCopilot: (prompt: string) => void;
  onGeneratePack: () => void;
}) {
  const isVesselRisk =
    campaign.daysUntilElliFWindow < 30 && campaign.overallStatus !== "Approved";

  return (
    <>
      <tr
        onClick={onToggle}
        className={cn(
          "cursor-pointer transition-colors hover:bg-slate-800/40",
          isVesselRisk && "bg-rose-950/10"
        )}
      >
        <td className="py-3 pl-4 pr-2 align-top">
          <div className="flex items-start gap-2">
            <button
              type="button"
              className="mt-0.5 rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Expand campaign details"
            >
              {expanded ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-slate-400">
                  {campaign.id}
                </span>
                <span className="font-semibold text-slate-100">
                  {campaign.cableSystemName}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                {campaign.routeSummary}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                <span>Ex-Owner: {campaign.formerOwner}</span>
                <span>•</span>
                <span>{campaign.lengthKm.toLocaleString()} km</span>
                <span>•</span>
                <span
                  className={cn(
                    campaign.hasHazardousRepeaters
                      ? "text-amber-300/90"
                      : "text-slate-400"
                  )}
                >
                  {campaign.repeaterCount} repeaters{" "}
                  {campaign.hasHazardousRepeaters ? "(A1180 PIC)" : "(B1115)"}
                </span>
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
                BASEL
              </span>
            )}
          </div>
          {campaign.natura2000Overlap && (
            <div className="mt-1.5 inline-flex items-center gap-1 rounded bg-emerald-950/60 px-1.5 py-0.5 text-[10px] text-emerald-300 border border-emerald-500/20">
              Natura 2000 / MPA
            </div>
          )}
        </td>

        {/* 5-Stage Pipeline Progress Bar */}
        <td className="px-3 py-3 align-top min-w-[260px]">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-slate-200">
              {campaign.currentStage}
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              Gate {campaign.stageIndex}/5
            </span>
          </div>
          <div className="mt-1.5 grid grid-cols-5 gap-1">
            {PIPELINE_STAGES.map((stage, idx) => {
              const stepNum = idx + 1;
              const isCompleted = stepNum < campaign.stageIndex || campaign.stageIndex === 5;
              const isCurrent = stepNum === campaign.stageIndex && campaign.stageIndex < 5;
              let barColor = "bg-slate-800";
              if (isCompleted) {
                barColor = "bg-emerald-500";
              } else if (isCurrent) {
                barColor =
                  campaign.overallStatus === "Blocked"
                    ? "bg-rose-500"
                    : campaign.overallStatus === "Missing EIA"
                    ? "bg-orange-400"
                    : "bg-sky-400";
              }
              return (
                <div key={stage} className="space-y-1">
                  <div className={cn("h-1.5 w-full rounded-full", barColor)} />
                  <div
                    className={cn(
                      "truncate text-[9px]",
                      stepNum === campaign.stageIndex
                        ? "font-semibold text-slate-200"
                        : "text-slate-500"
                    )}
                    title={stage}
                  >
                    {stage.replace(" Notification", "").replace(" for Elli F", "")}
                  </div>
                </div>
              );
            })}
          </div>
        </td>

        <td className="px-3 py-3 align-top">
          <div className="font-mono text-xs font-semibold text-slate-100">
            {formatEUR(campaign.totalBondEUR)}
          </div>
          <div className="mt-0.5 text-[10px] text-slate-400">
            {campaign.shoreEndLeases.length} Shore-End BMHs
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
              <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300 border border-rose-500/30">
                <AlertTriangle className="h-2.5 w-2.5" /> DELAY RISK
              </span>
            )}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-slate-400">
            ETA {campaign.elliFMobilizationDate}
          </div>
        </td>

        <td className="px-3 py-3 align-top">
          <Badge variant={statusBadgeVariant(campaign.overallStatus)}>
            {campaign.overallStatus}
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
                  `What regulatory permits, shore-end lease surrender steps, and Basel notifications are required to unblock ${campaign.cableSystemName} (${campaign.routeSummary}) with ${campaign.repeaterCount} repeaters?`
                )
              }
              title="Analyze with PermitCopilot AI"
            >
              <Sparkles className="h-3 w-3 text-sky-400" />
              AI Audit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onGeneratePack}
              title="Open in Permit Pack Generator"
            >
              Brief
            </Button>
          </div>
        </td>
      </tr>

      {/* Expanded Sub-Drawer: Permits + Shore-End Leases */}
      {expanded && (
        <tr className="bg-slate-950/65">
          <td colSpan={7} className="px-6 py-4">
            {campaign.criticalAlert && (
              <div className="mb-3 flex items-start gap-2 rounded border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
                <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{campaign.criticalAlert}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Sub-table 1: Individual Jurisdictional Permits */}
              <div className="lg:col-span-7">
                <div className="mb-2 flex items-center justify-between">
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Jurisdictional Permits & Basel Notifications ({campaign.permits.length})
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    Offloading: {campaign.offloadingPort}
                  </span>
                </div>
                <div className="space-y-2">
                  {campaign.permits.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-md border border-slate-800/90 bg-slate-900/70 p-2.5"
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
                          <span className="font-medium text-slate-100">
                            {p.name}
                          </span>
                        </div>
                        <Badge variant={statusBadgeVariant(p.status)}>
                          {p.status === "Approved" && (
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                          )}
                          {p.status}
                        </Badge>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Landmark className="h-3 w-3 text-slate-500" />
                          {p.authority}
                        </span>
                        <span className="font-mono text-[10px]">
                          Filed: {p.submittedDate} → Target: {p.targetApprovalDate} ({p.estimatedLeadDays}d)
                        </span>
                      </div>
                      {p.blockingReason && (
                        <div className="mt-1.5 rounded bg-amber-950/30 px-2 py-1 text-[11px] text-amber-200/90 border border-amber-500/20">
                          Bottleneck: {p.blockingReason}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Sub-table 2: Shore-End Leases & Financial Bonds */}
              <div className="lg:col-span-5">
                <div className="mb-2 flex items-center justify-between">
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Shore-End Leases (BMH) & Locked Bonds
                  </h4>
                </div>
                <div className="space-y-2">
                  {campaign.shoreEndLeases.map((lease) => (
                    <div
                      key={lease.beachManholeId}
                      className="rounded-md border border-slate-800/90 bg-slate-900/70 p-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-sky-400" />
                          <span className="font-medium text-slate-100">
                            {lease.landingPoint}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            ({lease.beachManholeId})
                          </span>
                        </div>
                        <span className="font-mono text-xs font-semibold text-amber-300">
                          {formatEUR(lease.bondHeldEUR)} bond
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-slate-400">
                        Landlord: {lease.landlordAuthority}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                        <span className="font-mono text-slate-300">
                          Rent: {formatEUR(lease.annualRentEUR)}/yr • Notice:{" "}
                          {lease.terminationNoticeMonths}m
                        </span>
                        <span className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-slate-300">
                          {lease.leaseStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
