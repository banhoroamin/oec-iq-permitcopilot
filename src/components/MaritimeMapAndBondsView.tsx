"use client";

import React, { useState } from "react";
import {
  ACTIVE_CAMPAIGNS,
  DecommissioningCampaign,
  JURISDICTION_META,
} from "@/data/regulatoryKB";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatEUR } from "@/lib/utils";
import {
  AlertTriangle,
  Compass,
  Euro,
  Landmark,
  Lock,
  MapPin,
  Ship,
  Sparkles,
  Unlock,
} from "lucide-react";

interface MaritimeMapAndBondsViewProps {
  onAskCopilot: (prompt: string) => void;
}

// Project geographic lon/lat (-10..27 E, 34..53 N) onto SVG 900x480 canvas
function projectCoord(lat: number, lon: number): { x: number; y: number } {
  const minLon = -10.0;
  const maxLon = 27.0;
  const minLat = 34.0;
  const maxLat = 53.0;
  const x = ((lon - minLon) / (maxLon - minLon)) * 840 + 30;
  const y = ((maxLat - lat) / (maxLat - minLat)) * 420 + 30;
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
}

function statusStrokeColor(status: DecommissioningCampaign["overallStatus"]) {
  switch (status) {
    case "Approved":
      return "#10b981"; // emerald-500
    case "In Review":
      return "#38bdf8"; // sky-400
    case "Missing EIA":
      return "#fb923c"; // orange-400
    case "Blocked":
      return "#f43f5e"; // rose-500
  }
}

export function MaritimeMapAndBondsView({
  onAskCopilot,
}: MaritimeMapAndBondsViewProps) {
  const [selectedCampaignId, setSelectedCampaignId] =
    useState<string>("CMP-2026-01");

  const activeCampaign =
    ACTIVE_CAMPAIGNS.find((c) => c.id === selectedCampaignId) ||
    ACTIVE_CAMPAIGNS[0];

  const allLeases = ACTIVE_CAMPAIGNS.flatMap((c) =>
    c.shoreEndLeases.map((l) => ({
      ...l,
      campaignId: c.id,
      cableSystemName: c.cableSystemName,
      daysUntilElliF: c.daysUntilElliFWindow,
      overallStatus: c.overallStatus,
    }))
  );

  const cadizHub = projectCoord(36.53, -6.29);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT: European & Mediterranean Subsea Cable GIS Operations Map */}
        <Card className="border-slate-800/90 bg-slate-900/75 lg:col-span-8">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 py-3">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-sky-400" />
              <div>
                <CardTitle className="text-sm font-semibold text-white">
                  NE Atlantic & Mediterranean Subsea Recovery Plotter
                </CardTitle>
                <p className="text-[11px] text-slate-400">
                  6 Out-of-Service Cable Corridors • 13 Beach Manholes (BMH) • OEC Cádiz R4 Recycling Hub
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[10px]">
              <span className="inline-flex items-center gap-1 text-rose-300">
                <span className="h-2 w-2 rounded-full bg-rose-500" /> Blocked
              </span>
              <span className="inline-flex items-center gap-1 text-orange-300">
                <span className="h-2 w-2 rounded-full bg-orange-400" /> Missing EIA
              </span>
              <span className="inline-flex items-center gap-1 text-sky-300">
                <span className="h-2 w-2 rounded-full bg-sky-400" /> In Review
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Ready for Elli F
              </span>
            </div>
          </CardHeader>

          <CardContent className="p-3">
            <div className="relative overflow-hidden rounded-lg border border-slate-800 bg-[#040b16]">
              <svg
                viewBox="0 0 900 480"
                className="h-auto w-full select-none"
                role="img"
                aria-label="European EEZ Submarine Cable Recovery Map"
              >
                <defs>
                  <pattern
                    id="maritimeGrid"
                    width="45"
                    height="45"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 45 0 L 0 0 0 45"
                      fill="none"
                      stroke="rgba(56, 189, 248, 0.07)"
                      strokeWidth="1"
                    />
                  </pattern>
                  <radialGradient id="cadizPulse" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(14, 165, 233, 0.45)" />
                    <stop offset="100%" stopColor="rgba(14, 165, 233, 0)" />
                  </radialGradient>
                </defs>

                {/* Bathymetric Coordinate Grid */}
                <rect width="900" height="480" fill="url(#maritimeGrid)" />

                {/* Simplified Georeferenced European Coastline Polygons */}
                {/* UK / Cornwall & SW Britain */}
                <polygon
                  points="115,32 185,30 205,78 165,105 118,112 135,75"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="1.2"
                />
                {/* France & Benelux */}
                <polygon
                  points="220,95 335,88 365,175 340,232 285,238 228,225 225,165 182,145"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="1.2"
                />
                {/* Iberian Peninsula (Spain & Portugal) */}
                <polygon
                  points="68,222 228,225 258,272 205,358 118,378 62,338"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="1.2"
                />
                {/* Italian Peninsula */}
                <polygon
                  points="345,175 435,175 525,295 542,318 498,352 465,310 382,235"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="1.2"
                />
                {/* Sicily */}
                <polygon
                  points="438,355 492,352 482,382 435,374"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="1.2"
                />
                {/* Corsica & Sardinia */}
                <polygon
                  points="375,252 392,252 394,280 376,280"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="1"
                />
                <polygon
                  points="368,292 395,292 394,336 366,336"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="1"
                />
                {/* Balearics (Mallorca) */}
                <polygon
                  points="272,298 296,295 298,310 274,312"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="1"
                />
                {/* Greece Mainland & Peloponnese */}
                <polygon
                  points="605,255 695,255 712,335 665,372 625,335"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="1.2"
                />
                {/* Crete */}
                <polygon
                  points="655,398 738,398 738,412 655,412"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="1.2"
                />
                {/* North Africa Coastline Reference */}
                <polygon
                  points="70,410 380,392 455,405 620,455 70,465"
                  fill="#0b1322"
                  stroke="#1e293b"
                  strokeWidth="1"
                />

                {/* Geographic EEZ Labels */}
                <text x="138" y="68" fill="#64748b" fontSize="10" fontFamily="monospace">
                  UK EEZ
                </text>
                <text x="262" y="165" fill="#64748b" fontSize="10" fontFamily="monospace">
                  FRANCE
                </text>
                <text x="130" y="295" fill="#64748b" fontSize="10" fontFamily="monospace">
                  SPAIN
                </text>
                <text x="420" y="255" fill="#64748b" fontSize="10" fontFamily="monospace">
                  ITALY
                </text>
                <text x="635" y="305" fill="#64748b" fontSize="10" fontFamily="monospace">
                  GREECE
                </text>
                <text x="115" y="178" fill="#1e3a5f" fontSize="10" fontFamily="monospace">
                  BAY OF BISCAY
                </text>
                <text x="530" y="380" fill="#1e3a5f" fontSize="10" fontFamily="monospace">
                  IONIAN BASIN
                </text>

                {/* Cádiz Recycling Facility & C/S Elli F Home Berth Halo */}
                <circle
                  cx={cadizHub.x}
                  cy={cadizHub.y}
                  r="24"
                  fill="url(#cadizPulse)"
                />

                {/* Cable System Subsea Routes */}
                {ACTIVE_CAMPAIGNS.map((camp) => {
                  const isSelected = camp.id === selectedCampaignId;
                  const pts = camp.mapWaypoints.map((wp) =>
                    projectCoord(wp.lat, wp.lon)
                  );
                  const pathD = pts
                    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`)
                    .join(" ");
                  const color = statusStrokeColor(camp.overallStatus);

                  return (
                    <g
                      key={camp.id}
                      onClick={() => setSelectedCampaignId(camp.id)}
                      className="cursor-pointer"
                    >
                      {isSelected && (
                        <path
                          d={pathD}
                          fill="none"
                          stroke={color}
                          strokeWidth="7"
                          strokeOpacity="0.22"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )}
                      <path
                        d={pathD}
                        fill="none"
                        stroke={color}
                        strokeWidth={isSelected ? "3" : "1.8"}
                        strokeDasharray={
                          camp.overallStatus === "Approved" ? "none" : "6 4"
                        }
                        strokeOpacity={isSelected ? "1" : "0.7"}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Waypoint & BMH Nodes */}
                      {pts.map((pt, idx) => {
                        const isEndpoint =
                          idx === 0 || idx === pts.length - 1;
                        if (!isEndpoint && !isSelected) return null;
                        return (
                          <g key={idx}>
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={isEndpoint ? (isSelected ? 5 : 3.5) : 2.5}
                              fill={isEndpoint ? color : "#0f172a"}
                              stroke="#f8fafc"
                              strokeWidth={isEndpoint ? "1.2" : "0.8"}
                            />
                            {isSelected && isEndpoint && (
                              <text
                                x={pt.x + 7}
                                y={pt.y - 6}
                                fill="#e2e8f0"
                                fontSize="9.5"
                                fontWeight="600"
                                fontFamily="monospace"
                              >
                                {camp.mapWaypoints[idx].label}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </g>
                  );
                })}

                {/* OEC Cádiz R4 Plant & C/S Elli F Marker */}
                <g>
                  <circle
                    cx={cadizHub.x}
                    cy={cadizHub.y}
                    r="6.5"
                    fill="#38bdf8"
                    stroke="#ffffff"
                    strokeWidth="1.8"
                  />
                  <text
                    x={cadizHub.x - 18}
                    y={cadizHub.y + 18}
                    fill="#38bdf8"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    ★ OEC CÁDIZ R4 + C/S ELLI F
                  </text>
                </g>
              </svg>
            </div>

            {/* Quick Campaign Selector Pills below Map */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {ACTIVE_CAMPAIGNS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCampaignId(c.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium transition-all",
                    c.id === selectedCampaignId
                      ? "border-sky-500 bg-sky-500/15 text-white"
                      : "border-slate-800 bg-slate-950/70 text-slate-400 hover:text-slate-200"
                  )}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: statusStrokeColor(c.overallStatus) }}
                  />
                  <span className="font-mono text-[10px]">{c.id}</span>
                  <span>{c.cableSystemName.split(" (")[0]}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* RIGHT: Focused Corridor Telemetry & Liability Card */}
        <Card className="border-slate-800/90 bg-slate-900/75 lg:col-span-4">
          <CardHeader className="border-b border-slate-800/80 py-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-sky-400">
                {activeCampaign.id} • {activeCampaign.codeName}
              </span>
              <Badge
                variant={
                  activeCampaign.overallStatus === "Approved"
                    ? "approved"
                    : activeCampaign.overallStatus === "Blocked"
                    ? "blocked"
                    : activeCampaign.overallStatus === "Missing EIA"
                    ? "missing"
                    : "review"
                }
              >
                {activeCampaign.overallStatus}
              </Badge>
            </div>
            <CardTitle className="mt-1 text-sm font-bold text-white">
              {activeCampaign.cableSystemName}
            </CardTitle>
            <p className="text-[11px] text-slate-400">
              {activeCampaign.manufacturerVintage}
            </p>
          </CardHeader>

          <CardContent className="space-y-3.5 p-4 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded border border-slate-800 bg-slate-950/70 p-2.5">
                <div className="text-[10px] text-slate-400">
                  C/S Elli F Mobilization
                </div>
                <div className="mt-0.5 flex items-center gap-1 font-mono text-sm font-bold text-white">
                  <Ship className="h-3.5 w-3.5 text-sky-400" />
                  {activeCampaign.daysUntilElliFWindow}d (
                  {activeCampaign.elliFMobilizationDate})
                </div>
              </div>
              <div className="rounded border border-slate-800 bg-slate-950/70 p-2.5">
                <div className="text-[10px] text-slate-400">
                  Bonds vs. Cádiz R4 Yield
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-amber-300">
                  {formatEUR(activeCampaign.totalBondEUR)}
                </div>
                <div className="font-mono text-[10px] text-emerald-400">
                  Yield:{" "}
                  {formatEUR(
                    activeCampaign.materialCircularity.estimatedCadizScrapValueEUR
                  )}
                </div>
              </div>
            </div>

            {activeCampaign.criticalAlert && (
              <div className="rounded border border-rose-500/30 bg-rose-950/30 p-2.5 text-[11px] text-rose-200">
                <div className="mb-1 flex items-center gap-1 font-semibold text-rose-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Operational Risk Alert
                </div>
                {activeCampaign.criticalAlert}
              </div>
            )}

            <div className="space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Shore-End Landings & Concessions
              </div>
              {activeCampaign.shoreEndLeases.map((l) => (
                <div
                  key={l.beachManholeId}
                  className="rounded border border-slate-800 bg-slate-950/60 p-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-100">
                      {l.landingPoint}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-amber-300">
                      {formatEUR(l.bondHeldEUR)}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                    {l.beachManholeId} • {l.coordinates}
                  </div>
                  <div className="mt-1 text-[10px] text-slate-400">
                    Release: {l.releaseCondition}
                  </div>
                </div>
              ))}
            </div>

            <Button
              className="w-full"
              onClick={() =>
                onAskCopilot(
                  `Provide a step-by-step regulatory & Basel PIC execution plan to clear ${activeCampaign.cableSystemName} (${activeCampaign.routeSummary}) and unlock its €${activeCampaign.totalBondEUR.toLocaleString()} shore-end bonds.`
                )
              }
            >
              <Sparkles className="h-3.5 w-3.5" />
              Run PermitCopilot Legal Audit on Corridor
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* BOTTOM: Master Shore-End Lease & Financial Bond Release Ledger (All 13 BMHs) */}
      <Card className="border-slate-800/90 bg-slate-900/70">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 py-3">
          <div className="flex items-center gap-2">
            <Euro className="h-4 w-4 text-amber-400" />
            <div>
              <CardTitle className="text-sm font-semibold text-white">
                Master Shore-End Lease & Financial Bond Release Ledger (13 Beach Manholes)
              </CardTitle>
              <p className="text-[11px] text-slate-400">
                Turn-key liability register tracking annual foreshore rents, guarantee instruments, and statutory release triggers
              </p>
            </div>
          </div>
          <div className="font-mono text-xs text-amber-300">
            Total Locked Capital: <strong>€7,660,000</strong> • Annual Lease Burn:{" "}
            <strong>€496,500/yr</strong>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/75 text-[10px] uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pl-4 pr-2">BMH ID & Landing</th>
                  <th className="px-2.5 py-2.5">EEZ</th>
                  <th className="px-2.5 py-2.5">Concession Authority & Ref</th>
                  <th className="px-2.5 py-2.5">Locked Bond</th>
                  <th className="px-2.5 py-2.5">Annual Rent</th>
                  <th className="px-2.5 py-2.5">Statutory Bond Release Gate</th>
                  <th className="py-2.5 pl-2 pr-4">Lease State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {allLeases.map((lease) => (
                  <tr
                    key={lease.beachManholeId}
                    className="hover:bg-slate-800/35"
                  >
                    <td className="py-2.5 pl-4 pr-2 align-top">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-100">
                        <MapPin className="h-3 w-3 text-sky-400 shrink-0" />
                        <span>{lease.landingPoint}</span>
                      </div>
                      <div className="font-mono text-[10px] text-slate-400">
                        {lease.beachManholeId} • {lease.cableSystemName.split(" (")[0]}
                      </div>
                    </td>
                    <td className="px-2.5 py-2.5 align-top">
                      <span
                        className={cn(
                          "rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                          JURISDICTION_META[lease.country].badgeClass
                        )}
                      >
                        {lease.country}
                      </span>
                    </td>
                    <td className="px-2.5 py-2.5 align-top">
                      <div className="flex items-center gap-1 text-slate-200">
                        <Landmark className="h-3 w-3 text-slate-500 shrink-0" />
                        <span>{lease.landlordAuthority}</span>
                      </div>
                      <div className="font-mono text-[10px] text-slate-500">
                        {lease.concessionRef} • {lease.ductLengthMeters}m duct
                      </div>
                    </td>
                    <td className="px-2.5 py-2.5 align-top">
                      <div className="font-mono font-semibold text-amber-300">
                        {formatEUR(lease.bondHeldEUR)}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {lease.bondInstrument}
                      </div>
                    </td>
                    <td className="px-2.5 py-2.5 align-top font-mono text-slate-300">
                      {formatEUR(lease.annualRentEUR)}/yr
                      <div className="text-[10px] text-slate-500">
                        {lease.terminationNoticeMonths}m notice
                      </div>
                    </td>
                    <td className="px-2.5 py-2.5 align-top max-w-xs text-[11px] text-slate-300">
                      {lease.releaseCondition}
                    </td>
                    <td className="py-2.5 pl-2 pr-4 align-top">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-medium",
                          lease.leaseStatus === "Clearance Pending Inspection"
                            ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                            : lease.leaseStatus === "Termination Notice Filed"
                            ? "border-sky-500/35 bg-sky-500/10 text-sky-300"
                            : "border-amber-500/35 bg-amber-500/10 text-amber-300"
                        )}
                      >
                        {lease.leaseStatus === "Clearance Pending Inspection" ? (
                          <Unlock className="h-2.5 w-2.5" />
                        ) : (
                          <Lock className="h-2.5 w-2.5" />
                        )}
                        {lease.leaseStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
