"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CitedChunk,
  QUICK_PROMPTS,
  retrieveRegulatoryClauses,
  synthesizeLocalRagResponse,
} from "@/lib/ragEngine";
import {
  JURISDICTION_META,
  JurisdictionCode,
  REGULATORY_KB,
} from "@/data/regulatoryKB";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  AlertOctagon,
  BookOpenCheck,
  Bot,
  CheckCircle2,
  Cpu,
  ExternalLink,
  KeyRound,
  Library,
  Scale,
  Send,
  Sparkles,
  User,
} from "lucide-react";

export interface LlmSettings {
  enabled: boolean;
  provider: "gemini" | "openai";
  apiKey: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: CitedChunk[];
  mode?: "local-bm25" | "llm-synthesized";
  latencyMs?: number;
  errorNote?: string;
}

interface PermitCopilotChatProps {
  initialPrompt?: string | null;
  onConsumeInitialPrompt?: () => void;
  llmSettings: LlmSettings;
  onOpenSettings: () => void;
}

function renderHighlightedExcerpt(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <mark
          key={idx}
          className="rounded bg-amber-400/25 px-1 py-0.5 font-medium text-amber-200 ring-1 ring-amber-400/40"
        >
          {part.slice(2, -2)}
        </mark>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function renderFormattedMarkdown(
  markdown: string,
  onSelectCitationId: (id: string) => void
) {
  const lines = markdown.split("\n");
  return (
    <div className="space-y-2 text-xs leading-relaxed text-slate-200">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={lineIdx} className="h-1" />;

        if (trimmed.startsWith("### ")) {
          return (
            <h3
              key={lineIdx}
              className="border-b border-slate-800 pb-1.5 text-sm font-semibold text-white"
            >
              {renderInlineTokens(trimmed.slice(4), onSelectCitationId)}
            </h3>
          );
        }

        if (trimmed.startsWith("#### ")) {
          return (
            <h4
              key={lineIdx}
              className="pt-1 text-xs font-semibold uppercase tracking-wider text-sky-300"
            >
              {renderInlineTokens(trimmed.slice(5), onSelectCitationId)}
            </h4>
          );
        }

        if (trimmed.startsWith("- ")) {
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
              <span>
                {renderInlineTokens(trimmed.slice(2), onSelectCitationId)}
              </span>
            </div>
          );
        }

        if (/^\d+\.\s/.test(trimmed)) {
          return (
            <div key={lineIdx} className="pl-1 font-normal text-slate-200">
              {renderInlineTokens(trimmed, onSelectCitationId)}
            </div>
          );
        }

        return (
          <p key={lineIdx}>
            {renderInlineTokens(trimmed, onSelectCitationId)}
          </p>
        );
      })}
    </div>
  );
}

function renderInlineTokens(
  text: string,
  onSelectCitationId: (id: string) => void
) {
  const tokenRegex =
    /(\[[A-Z]+-[A-Z0-9-]+\]|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const segments = text.split(tokenRegex);

  return segments.map((seg, i) => {
    if (!seg) return null;

    if (/^\[[A-Z]+-[A-Z0-9-]+\]$/.test(seg)) {
      const id = seg.slice(1, -1);
      return (
        <button
          key={i}
          type="button"
          onClick={() => onSelectCitationId(id)}
          className="mx-0.5 inline-flex items-center gap-0.5 rounded border border-sky-500/40 bg-sky-500/15 px-1.5 py-0.2 font-mono text-[10px] font-semibold text-sky-300 hover:bg-sky-500/30"
          title={`Inspect regulatory source ${id}`}
        >
          {id}
        </button>
      );
    }

    if (seg.startsWith("`") && seg.endsWith("`")) {
      const inner = seg.slice(1, -1);
      if (/^\[?[A-Z]+-[A-Z0-9-]+\]?$/.test(inner)) {
        const cleanId = inner.replace(/^\[|\]$/g, "");
        return (
          <button
            key={i}
            type="button"
            onClick={() => onSelectCitationId(cleanId)}
            className="mx-0.5 inline-flex items-center gap-0.5 rounded border border-sky-500/40 bg-sky-500/15 px-1.5 py-0.2 font-mono text-[10px] font-semibold text-sky-300 hover:bg-sky-500/30"
          >
            {cleanId}
          </button>
        );
      }
      return (
        <code
          key={i}
          className="rounded bg-slate-800 px-1 py-0.5 font-mono text-[10.5px] text-amber-200"
        >
          {inner}
        </code>
      );
    }

    if (seg.startsWith("**") && seg.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-white">
          {seg.slice(2, -2)}
        </strong>
      );
    }

    if (seg.startsWith("*") && seg.endsWith("*")) {
      return (
        <em key={i} className="italic text-slate-300">
          {seg.slice(1, -1)}
        </em>
      );
    }

    return <span key={i}>{seg}</span>;
  });
}

export function PermitCopilotChat({
  initialPrompt,
  onConsumeInitialPrompt,
  llmSettings,
  onOpenSettings,
}: PermitCopilotChatProps) {
  const defaultQuery = QUICK_PROMPTS[0].prompt;
  const defaultCitations = retrieveRegulatoryClauses(defaultQuery, 4);
  const defaultResponse = synthesizeLocalRagResponse(
    defaultQuery,
    defaultCitations
  );

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-init-user",
      role: "user",
      content: defaultQuery,
    },
    {
      id: "msg-init-assistant",
      role: "assistant",
      content: defaultResponse.answerMarkdown,
      citations: defaultResponse.citations,
      mode: defaultResponse.mode,
      latencyMs: defaultResponse.latencyMs,
    },
  ]);

  const [activeCitations, setActiveCitations] =
    useState<CitedChunk[]>(defaultCitations);
  const [rightPaneMode, setRightPaneMode] = useState<"cited" | "browse-all">(
    "cited"
  );
  const [browseJurisdiction, setBrowseJurisdiction] = useState<
    JurisdictionCode | "ALL"
  >("ALL");
  const [focusedClauseId, setFocusedClauseId] = useState<string | null>(
    defaultCitations[0]?.clause.id ?? null
  );
  const [inputVal, setInputVal] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const sourceRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const scrollToClause = (clauseId: string) => {
    setRightPaneMode("cited");
    setFocusedClauseId(clauseId);
    const existsInPanel = activeCitations.some((c) => c.clause.id === clauseId);
    if (!existsInPanel) {
      const found = REGULATORY_KB.find((c) => c.id === clauseId);
      if (found) {
        setActiveCitations((prev) => [
          {
            clause: found,
            score: 12.0,
            confidencePct: 98,
            matchedTerms: [],
            highlightedExcerpt: found.verbatimExcerpt,
          },
          ...prev,
        ]);
      }
    }
    setTimeout(() => {
      sourceRefs.current[clauseId]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }, 60);
  };

  const handleSendQuery = async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal("");
    setIsLoading(true);
    setRightPaneMode("cited");

    const start = performance.now();

    try {
      const retrieved = retrieveRegulatoryClauses(query, 4);

      if (llmSettings.enabled && llmSettings.apiKey.trim().length > 8) {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query,
            provider: llmSettings.provider,
            apiKey: llmSettings.apiKey.trim(),
          }),
        });

        const data = await res.json();
        if (res.ok && data.answerMarkdown) {
          const latencyMs = Math.round(performance.now() - start);
          const citations: CitedChunk[] = data.citations || retrieved;
          setMessages((prev) => [
            ...prev,
            {
              id: `asst-${Date.now()}`,
              role: "assistant",
              content: data.answerMarkdown,
              citations,
              mode: "llm-synthesized",
              latencyMs,
            },
          ]);
          setActiveCitations(citations);
          setFocusedClauseId(citations[0]?.clause.id ?? null);
          setIsLoading(false);
          return;
        } else {
          const local = synthesizeLocalRagResponse(query, retrieved);
          setMessages((prev) => [
            ...prev,
            {
              id: `asst-${Date.now()}`,
              role: "assistant",
              content: local.answerMarkdown,
              citations: local.citations,
              mode: "local-bm25",
              latencyMs: local.latencyMs,
              errorNote: `Cloud LLM unavailable (${
                data.error || "API error"
              }) — automatically served via Local Hybrid BM25 RAG.`,
            },
          ]);
          setActiveCitations(local.citations);
          setFocusedClauseId(local.citations[0]?.clause.id ?? null);
          setIsLoading(false);
          return;
        }
      }

      const localResult = synthesizeLocalRagResponse(query, retrieved);
      setMessages((prev) => [
        ...prev,
        {
          id: `asst-${Date.now()}`,
          role: "assistant",
          content: localResult.answerMarkdown,
          citations: localResult.citations,
          mode: "local-bm25",
          latencyMs: localResult.latencyMs,
        },
      ]);
      setActiveCitations(localResult.citations);
      setFocusedClauseId(localResult.citations[0]?.clause.id ?? null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialPrompt) {
      handleSendQuery(initialPrompt);
      onConsumeInitialPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const displayedRightChunks: CitedChunk[] =
    rightPaneMode === "cited"
      ? activeCitations
      : REGULATORY_KB.filter(
          (c) =>
            browseJurisdiction === "ALL" ||
            c.jurisdiction === browseJurisdiction
        ).map((clause) => ({
          clause,
          score: 10,
          confidencePct: 100,
          matchedTerms: [],
          highlightedExcerpt: clause.verbatimExcerpt,
        }));

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* LEFT PANE: RAG Conversation & Quick Prompts */}
      <Card className="flex h-[calc(100vh-180px)] min-h-[600px] flex-col border-slate-800/90 bg-slate-900/70 lg:col-span-7">
        <CardHeader className="flex flex-row items-center justify-between border-b border-slate-800/80 py-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-md border border-sky-500/30 bg-sky-500/15 p-1.5 text-sky-400">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold text-white">
                PermitCopilot AI — Maritime, Lease & Basel RAG Counsel
              </CardTitle>
              <p className="text-[11px] text-slate-400">
                {REGULATORY_KB.length} Statutory Clauses Indexed • Cross-Checked Against 6 Live OEC Campaigns
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors",
              llmSettings.enabled && llmSettings.apiKey
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-800"
            )}
          >
            {llmSettings.enabled && llmSettings.apiKey ? (
              <>
                <Sparkles className="h-3 w-3 text-emerald-400" />
                Mode 2: {llmSettings.provider === "gemini" ? "Gemini" : "OpenAI"}
              </>
            ) : (
              <>
                <Cpu className="h-3 w-3 text-sky-400" />
                Mode 1: Hybrid BM25
              </>
            )}
          </button>
        </CardHeader>

        {/* Quick Prompts Strip */}
        <div className="border-b border-slate-800/80 bg-slate-950/45 px-4 py-2.5">
          <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Verified Maritime & Basel Queries
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp.label}
                type="button"
                onClick={() => handleSendQuery(qp.prompt)}
                disabled={isLoading}
                className="inline-flex items-center gap-1.5 rounded border border-slate-800 bg-slate-900/90 px-2 py-1 text-[11px] text-slate-300 transition-colors hover:border-sky-500/40 hover:bg-slate-800 hover:text-white disabled:opacity-50"
              >
                <span className="font-mono text-[9px] font-semibold text-sky-400">
                  {qp.tag}
                </span>
                <span>{qp.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Message Stream */}
        <CardContent className="flex-1 space-y-4 overflow-y-auto p-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex gap-3",
                msg.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              {msg.role === "assistant" && (
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-sky-500/30 bg-sky-500/10 text-sky-400">
                  <Scale className="h-3.5 w-3.5" />
                </div>
              )}

              <div
                className={cn(
                  "max-w-[90%] rounded-lg px-3.5 py-2.5",
                  msg.role === "user"
                    ? "border border-sky-500/30 bg-sky-500/15 text-slate-100"
                    : "border border-slate-800 bg-slate-950/75 text-slate-200"
                )}
              >
                {msg.role === "user" ? (
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <User className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                    <span>{msg.content}</span>
                  </div>
                ) : (
                  <div>
                    {msg.errorNote && (
                      <div className="mb-2 rounded border border-amber-500/30 bg-amber-950/30 px-2.5 py-1 text-[11px] text-amber-200">
                        {msg.errorNote}
                      </div>
                    )}
                    {renderFormattedMarkdown(msg.content, scrollToClause)}

                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2">
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="text-[10px] text-slate-500">
                            Cited Clauses:
                          </span>
                          {msg.citations.map((cit) => (
                            <button
                              key={cit.clause.id}
                              type="button"
                              onClick={() => {
                                setActiveCitations(msg.citations!);
                                scrollToClause(cit.clause.id);
                              }}
                              className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-sky-300 hover:border-sky-500/50"
                            >
                              {cit.clause.id} ({cit.confidencePct}%)
                            </button>
                          ))}
                        </div>
                        <span className="font-mono text-[10px] text-slate-500">
                          {msg.mode === "llm-synthesized"
                            ? "LLM RAG Synthesis"
                            : "Hybrid BM25 Local"}{" "}
                          • {msg.latencyMs}ms
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <div className="h-2 w-2 animate-ping rounded-full bg-sky-400" />
              Retrieving statutory clauses & auditing OEC campaigns...
            </div>
          )}
          <div ref={chatEndRef} />
        </CardContent>

        {/* Chat Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendQuery(inputVal);
          }}
          className="border-t border-slate-800/80 bg-slate-950/60 p-3"
        >
          <div className="flex items-center gap-2">
            <Input
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Ask about Basel A1180/A1190, 12 NM vs High Seas, Crown Estate Deed of Surrender, Loi sur l'Eau, VIncA..."
              className="h-9 flex-1 bg-slate-900"
            />
            <Button
              type="submit"
              disabled={isLoading || !inputVal.trim()}
              className="h-9"
            >
              <Send className="h-3.5 w-3.5" />
              Query KB
            </Button>
          </div>
        </form>
      </Card>

      {/* RIGHT PANE: Cited Regulatory Sources & Full Statutory Corpus Browser */}
      <Card className="flex h-[calc(100vh-180px)] min-h-[600px] flex-col border-slate-800/90 bg-slate-900/70 lg:col-span-5">
        <CardHeader className="border-b border-slate-800/80 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpenCheck className="h-4 w-4 text-amber-400" />
              <div>
                <CardTitle className="text-sm font-semibold text-white">
                  {rightPaneMode === "cited"
                    ? `Cited Regulatory Sources (${activeCitations.length})`
                    : `Full Regulatory Corpus (${displayedRightChunks.length}/${REGULATORY_KB.length})`}
                </CardTitle>
                <p className="text-[11px] text-slate-400">
                  Verbatim statutory clauses, waste codes & enforcement triggers
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 rounded-md border border-slate-800 bg-slate-950 p-0.5">
              <button
                type="button"
                onClick={() => setRightPaneMode("cited")}
                className={cn(
                  "rounded px-2 py-1 text-[10px] font-medium transition-colors",
                  rightPaneMode === "cited"
                    ? "bg-sky-500 text-slate-950 font-semibold"
                    : "text-slate-400 hover:text-white"
                )}
              >
                Cited ({activeCitations.length})
              </button>
              <button
                type="button"
                onClick={() => setRightPaneMode("browse-all")}
                className={cn(
                  "inline-flex items-center gap-1 rounded px-2 py-1 text-[10px] font-medium transition-colors",
                  rightPaneMode === "browse-all"
                    ? "bg-sky-500 text-slate-950 font-semibold"
                    : "text-slate-400 hover:text-white"
                )}
              >
                <Library className="h-3 w-3" />
                Corpus ({REGULATORY_KB.length})
              </button>
              <Button variant="ghost" size="sm" onClick={onOpenSettings} className="h-6 px-1.5">
                <KeyRound className="h-3 w-3 text-slate-400" />
              </Button>
            </div>
          </div>

          {rightPaneMode === "browse-all" && (
            <div className="mt-2.5 flex flex-wrap gap-1">
              {(
                [
                  "ALL",
                  "BASEL",
                  "ES",
                  "IT",
                  "FR",
                  "UK",
                  "GR",
                  "ICPC_UNCLOS",
                ] as const
              ).map((j) => (
                <button
                  key={j}
                  type="button"
                  onClick={() => setBrowseJurisdiction(j)}
                  className={cn(
                    "rounded border px-1.5 py-0.5 font-mono text-[10px]",
                    browseJurisdiction === j
                      ? "border-sky-500 bg-sky-500/20 text-white"
                      : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
                  )}
                >
                  {j === "ICPC_UNCLOS" ? "UNCLOS/ICPC" : j}
                </button>
              ))}
            </div>
          )}
        </CardHeader>

        <CardContent className="flex-1 space-y-3 overflow-y-auto p-4">
          {displayedRightChunks.map((cit) => {
            const c = cit.clause;
            const isFocused = focusedClauseId === c.id;
            return (
              <div
                key={c.id}
                ref={(el) => {
                  sourceRefs.current[c.id] = el;
                }}
                onClick={() => setFocusedClauseId(c.id)}
                className={cn(
                  "cursor-pointer rounded-lg border p-3.5 transition-all",
                  isFocused
                    ? "border-sky-500/60 bg-slate-950/90 ring-1 ring-sky-500/30"
                    : "border-slate-800 bg-slate-950/55 hover:border-slate-700"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                        JURISDICTION_META[c.jurisdiction].badgeClass
                      )}
                    >
                      {JURISDICTION_META[c.jurisdiction].short}
                    </span>
                    <span className="font-mono text-xs font-bold text-sky-300">
                      {c.id}
                    </span>
                  </div>
                  {rightPaneMode === "cited" && (
                    <span className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                      Match {cit.confidencePct}% (BM25 {cit.score.toFixed(1)})
                    </span>
                  )}
                </div>

                <h4 className="mt-2 text-xs font-semibold text-white">
                  {c.title}
                </h4>

                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400">
                  <span className="font-medium text-slate-300">
                    {c.authority}
                  </span>
                  <span>•</span>
                  <span className="italic text-sky-300/90">
                    {c.legalReference}
                  </span>
                </div>

                {/* Waste / Technical Statutory Codes */}
                <div className="mt-2 flex flex-wrap gap-1">
                  {c.wasteOrTechnicalCodes.map((code) => (
                    <span
                      key={code}
                      className="rounded border border-slate-700/80 bg-slate-900 px-1.5 py-0.5 font-mono text-[9.5px] text-slate-300"
                    >
                      {code}
                    </span>
                  ))}
                </div>

                {/* Highlighted Verbatim Excerpt */}
                <div className="mt-2.5 rounded border-l-2 border-amber-400 bg-slate-900/90 p-2.5 text-[11px] leading-relaxed text-slate-200">
                  <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-amber-300/90">
                    <span>Verbatim Statutory Excerpt</span>
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </div>
                  {renderHighlightedExcerpt(cit.highlightedExcerpt)}
                </div>

                {/* Enforcement / Bond Trigger */}
                <div className="mt-2 flex items-start gap-1.5 rounded border border-rose-500/20 bg-rose-950/20 p-2 text-[10.5px] text-rose-200/90">
                  <AlertOctagon className="mt-0.5 h-3 w-3 shrink-0 text-rose-400" />
                  <span>
                    <strong>Enforcement / Bond Trigger:</strong>{" "}
                    {c.penaltyOrBondTrigger}
                  </span>
                </div>

                {/* Statutory Lead Time & Key Checklist */}
                <div className="mt-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Statutory Lead Time:</span>
                    <span className="font-mono font-semibold text-emerald-300">
                      {c.leadTimeDays}
                    </span>
                  </div>

                  <div className="space-y-1 pt-1">
                    {c.keyRequirements.map((req, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-1.5 text-[11px] text-slate-300"
                      >
                        <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400" />
                        <span>{req}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
