"use client";

import React, { useEffect, useState } from "react";
import { PermitsTrackerView } from "@/components/PermitsTrackerView";
import { MaritimeMapAndBondsView } from "@/components/MaritimeMapAndBondsView";
import {
  LlmSettings,
  PermitCopilotChat,
} from "@/components/PermitCopilotChat";
import { PermitPackGeneratorView } from "@/components/PermitPackGeneratorView";
import { PermitGeneratorInput, OriginCountry } from "@/lib/permitGenerator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  Bot,
  Cable,
  Compass,
  Cpu,
  FileSpreadsheet,
  KeyRound,
  LayoutDashboard,
  Settings2,
  ShieldCheck,
  Ship,
  Sparkles,
} from "lucide-react";

type ActiveTab = "tracker" | "map-bonds" | "copilot" | "generator";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("tracker");
  const [pendingCopilotPrompt, setPendingCopilotPrompt] = useState<
    string | null
  >(null);
  const [generatorPreset, setGeneratorPreset] =
    useState<Partial<PermitGeneratorInput> | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [llmSettings, setLlmSettings] = useState<LlmSettings>({
    enabled: false,
    provider: "gemini",
    apiKey: "",
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("oec_iq_llm_settings");
      if (saved) {
        const parsed = JSON.parse(saved);
        setLlmSettings({
          enabled: !!parsed.enabled,
          provider: parsed.provider === "openai" ? "openai" : "gemini",
          apiKey: parsed.apiKey || "",
        });
      }
    } catch {
      // ignore local storage errors
    }
  }, []);

  const saveLlmSettings = (next: LlmSettings) => {
    setLlmSettings(next);
    try {
      localStorage.setItem("oec_iq_llm_settings", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAskCopilotFromTracker = (prompt: string) => {
    setPendingCopilotPrompt(prompt);
    setActiveTab("copilot");
  };

  const handleOpenPackFromTracker = (
    country: OriginCountry,
    campaignName: string,
    hasRepeaters: boolean,
    hasNatura2000: boolean,
    repeaterCount: number,
    lengthKm: number
  ) => {
    setGeneratorPreset({
      campaignName: `${campaignName} — Permit & DTS Pack`,
      originCountry: country,
      hasShoreEndBMH: true,
      hasRepeaters,
      hasCoalTarBitumen: campaignName.toLowerCase().includes("coax"),
      hasNatura2000,
      repeaterCount,
      estimatedLengthKm: lengthKm,
    });
    setActiveTab("generator");
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Command Header (Linear / Foundry Aesthetic) */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1460px] flex-col gap-3 px-4 py-2.5 xl:flex-row xl:items-center xl:justify-between">
          {/* Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/40 bg-sky-500/15 text-sky-400 shadow-sm">
              <Cable className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold tracking-tight text-white">
                  OEC-IQ <span className="text-sky-400">|</span> PermitCopilot
                </span>
                <span className="rounded border border-sky-500/30 bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300">
                  v3.0 FOUNDRY OPS
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Oceanic Environmental Cables GmbH • Subsea Liability, EEZ Permitting & Basel R4 Platform
              </p>
            </div>
          </div>

          {/* 4-Module Navigation Tabs */}
          <nav className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800/90 bg-slate-900/80 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("tracker")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all",
                activeTab === "tracker"
                  ? "bg-sky-500 font-semibold text-slate-950 shadow-sm"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              )}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              1. Permits & RPL Matrix
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("map-bonds")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all",
                activeTab === "map-bonds"
                  ? "bg-sky-500 font-semibold text-slate-950 shadow-sm"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              )}
            >
              <Compass className="h-3.5 w-3.5" />
              2. EEZ GIS Map & Bond Ledger
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("copilot")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all",
                activeTab === "copilot"
                  ? "bg-sky-500 font-semibold text-slate-950 shadow-sm"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              )}
            >
              <Bot className="h-3.5 w-3.5" />
              3. PermitCopilot AI (RAG)
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("generator")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all",
                activeTab === "generator"
                  ? "bg-sky-500 font-semibold text-slate-950 shadow-sm"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              )}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              4. Permit & DTS Pack Builder
            </button>
          </nav>

          {/* Vessel Telemetry Pill & RAG Engine Settings */}
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-md border border-slate-800 bg-slate-900/75 px-2.5 py-1.5 text-[11px] 2xl:flex">
              <Ship className="h-3.5 w-3.5 text-emerald-400" />
              <span className="font-mono font-semibold text-white">
                C/S Elli F
              </span>
              <span className="text-slate-600">|</span>
              <span className="font-mono text-rose-300">€36.5k/d</span>
              <span className="text-slate-600">|</span>
              <span className="font-mono text-sky-300">Cádiz R4</span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSettingsOpen(true)}
              className="gap-1.5"
            >
              <Settings2 className="h-3.5 w-3.5 text-sky-400" />
              {llmSettings.enabled && llmSettings.apiKey ? (
                <span className="text-emerald-300">LLM Active</span>
              ) : (
                <span>RAG Settings</span>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-[1460px] flex-1 px-4 py-4">
        {activeTab === "tracker" && (
          <PermitsTrackerView
            onAskCopilot={handleAskCopilotFromTracker}
            onGeneratePackForCountry={handleOpenPackFromTracker}
          />
        )}

        {activeTab === "map-bonds" && (
          <MaritimeMapAndBondsView onAskCopilot={handleAskCopilotFromTracker} />
        )}

        {activeTab === "copilot" && (
          <PermitCopilotChat
            initialPrompt={pendingCopilotPrompt}
            onConsumeInitialPrompt={() => setPendingCopilotPrompt(null)}
            llmSettings={llmSettings}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        {activeTab === "generator" && (
          <PermitPackGeneratorView presetInput={generatorPreset} />
        )}
      </main>

      {/* Footer Status Bar */}
      <footer className="no-print border-t border-slate-800/80 bg-slate-950/90 px-4 py-2.5 text-[11px] text-slate-500">
        <div className="mx-auto flex max-w-[1460px] flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            <span>
              Oceanic Environmental Cables GmbH — Subsea Turn-Key Liability, Shore-End Bond & Basel R4 Platform
            </span>
          </div>
          <div className="font-mono text-[10px] text-slate-400">
            13 Statutory Clauses • 6 Active Systems (5,855 km / €7.66M Bonds / €35.7M Cádiz R4 Yield)
          </div>
        </div>
      </footer>

      {/* Hybrid RAG Engine Settings Modal */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-sky-400" />
              Hybrid RAG Synthesis Engine Configuration
            </DialogTitle>
            <DialogDescription>
              PermitCopilot runs out-of-the-box with zero configuration using its Local Hybrid BM25 + Maritime Legal Expander (Mode 1). Optionally enable Mode 2 with a Gemini or OpenAI API key for full generative LLM synthesis over the same verified statutory clauses and live campaign telemetry.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 p-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 font-semibold text-white">
                  {llmSettings.enabled ? (
                    <>
                      <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                      Mode 2: Cloud LLM RAG Synthesis Enabled
                    </>
                  ) : (
                    <>
                      <Cpu className="h-3.5 w-3.5 text-sky-400" />
                      Mode 1: Zero-Config Local Hybrid BM25 (Default)
                    </>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">
                  Toggle on to synthesize answers via Gemini 2.5 Flash or OpenAI GPT-4o-mini.
                </p>
              </div>
              <Switch
                checked={llmSettings.enabled}
                onCheckedChange={(checked) =>
                  saveLlmSettings({ ...llmSettings, enabled: checked })
                }
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-medium text-slate-300">LLM Provider</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    saveLlmSettings({ ...llmSettings, provider: "gemini" })
                  }
                  className={cn(
                    "rounded-md border px-3 py-2 font-medium transition-colors",
                    llmSettings.provider === "gemini"
                      ? "border-sky-500 bg-sky-500/15 text-white"
                      : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
                  )}
                >
                  Google Gemini (gemini-2.5-flash)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    saveLlmSettings({ ...llmSettings, provider: "openai" })
                  }
                  className={cn(
                    "rounded-md border px-3 py-2 font-medium transition-colors",
                    llmSettings.provider === "openai"
                      ? "border-sky-500 bg-sky-500/15 text-white"
                      : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
                  )}
                >
                  OpenAI (gpt-4o-mini)
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-medium text-slate-300">
                {llmSettings.provider === "gemini"
                  ? "Gemini API Key (AIza...)"
                  : "OpenAI API Key (sk-...)"}
              </label>
              <Input
                type="password"
                placeholder={
                  llmSettings.provider === "gemini"
                    ? "Enter Google AI Studio API key..."
                    : "Enter OpenAI API key..."
                }
                value={llmSettings.apiKey}
                onChange={(e) =>
                  saveLlmSettings({ ...llmSettings, apiKey: e.target.value })
                }
              />
              <p className="text-[10px] text-slate-500">
                Stored locally in your browser (`localStorage`) and sent only to `/api/chat` when Mode 2 is active. Automatic fallback to Mode 1 if empty or invalid.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  saveLlmSettings({
                    enabled: false,
                    provider: "gemini",
                    apiKey: "",
                  });
                }}
              >
                Reset to Mode 1 (Local)
              </Button>
              <Button onClick={() => setSettingsOpen(false)}>
                Save & Apply
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
