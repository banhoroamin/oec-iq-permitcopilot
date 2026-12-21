import { NextRequest, NextResponse } from "next/server";
import { retrieveRegulatoryClauses } from "@/lib/ragEngine";
import { ACTIVE_CAMPAIGNS } from "@/data/regulatoryKB";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      query,
      provider,
      apiKey,
    }: {
      query: string;
      provider: "gemini" | "openai";
      apiKey: string;
    } = body;

    if (!query || !apiKey) {
      return NextResponse.json(
        { error: "Missing query or API key." },
        { status: 400 }
      );
    }

    const citations = retrieveRegulatoryClauses(query, 5);
    const contextBlock = citations
      .map(
        (c) =>
          `[${c.clause.id}] (${c.clause.jurisdictionLabel} | Authority: ${c.clause.authority} | Legal Ref: ${c.clause.legalReference} | Lead time: ${c.clause.leadTimeDays})\nTechnical/Waste Codes: ${c.clause.wasteOrTechnicalCodes.join(", ")}\nPenalty/Bond Trigger: ${c.clause.penaltyOrBondTrigger}\nVerbatim Clause: ${c.clause.verbatimExcerpt}\nKey Requirements:\n- ${c.clause.keyRequirements.join("\n- ")}`
      )
      .join("\n\n---\n\n");

    const portfolioSummary = ACTIVE_CAMPAIGNS.map(
      (c) =>
        `- ${c.id} ${c.cableSystemName} (${c.routeSummary}): Stage=${c.currentStage}, Status=${c.overallStatus}, Elli F in ${c.daysUntilElliFWindow}d, Bond=€${c.totalBondEUR}, Repeaters=${c.repeaterCount}, ScrapValue=€${c.materialCircularity.estimatedCadizScrapValueEUR}`
    ).join("\n");

    const systemPrompt = `You are OEC-IQ PermitCopilot, Senior Maritime & Environmental Regulatory Counsel AI for Oceanic Environmental Cables GmbH (OEC).
OEC acquires out-of-service submarine cables via turn-key liability transfer (shore-end leases, financial bonds, EEZ permits, and Basel Convention shipments to OEC's Cádiz R4/R5 recycling facility) operating recovery vessel C/S Elli F (€36,500/day standby cost).
Answer strictly in concise, high-precision professional English Markdown grounded on the provided regulatory sources and active OEC portfolio.
Always cite exact clause IDs in brackets like [BASEL-PIC-01], [UK-TCE-02], or [ICPC-CROSSING-02]. Highlight statutory lead times, waste codes (A1180/A1190/B1115), bond release triggers, and actionable mitigation options for C/S Elli F.`;

    const userContent = `REGULATORY SOURCES:\n${contextBlock}\n\nACTIVE OEC CAMPAIGN PORTFOLIO:\n${portfolioSummary}\n\nPROJECT MANAGER QUESTION:\n${query}`;

    let answerMarkdown = "";

    if (provider === "gemini") {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;
      const res = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userContent }] }],
          generationConfig: { temperature: 0.15 },
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        return NextResponse.json(
          { error: `Gemini API error (${res.status}): ${errText.slice(0, 240)}` },
          { status: res.status }
        );
      }

      const data = await res.json();
      answerMarkdown =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "No content returned from Gemini.";
    } else {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.15,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userContent },
          ],
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        return NextResponse.json(
          { error: `OpenAI API error (${res.status}): ${errText.slice(0, 240)}` },
          { status: res.status }
        );
      }

      const data = await res.json();
      answerMarkdown =
        data?.choices?.[0]?.message?.content ||
        "No content returned from OpenAI.";
    }

    return NextResponse.json({
      answerMarkdown,
      citations,
      mode: "llm-synthesized",
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Unexpected LLM route error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
