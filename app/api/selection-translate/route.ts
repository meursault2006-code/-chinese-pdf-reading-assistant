import { NextRequest, NextResponse } from "next/server";
import type { SelectionTranslation } from "@/lib/types";
import { enforceRateLimit, getAiClient, jsonError, parseJsonPayload } from "@/lib/ai-server";
import { requireApiAuth } from "@/lib/auth";

export const runtime = "nodejs";

const systemPrompt = `You are a concise Chinese reading tutor for English-speaking learners.
Explain selected Chinese text clearly.
Return only valid JSON.
Do not include markdown.
If it is a word or short phrase, include part of speech.
If it is a sentence, explain the whole sentence briefly.
Provide pinyin with tone marks and estimate HSK level if possible.`;

export async function POST(request: NextRequest) {
  const authError = await requireApiAuth(request);
  if (authError) return authError;

  const rateLimit = enforceRateLimit(request, 60);
  if (rateLimit) return rateLimit;

  try {
    const body = (await request.json()) as {
      text?: unknown;
      sourceSentence?: unknown;
    };

    const text = typeof body.text === "string" ? body.text.trim() : "";
    const sourceSentence = typeof body.sourceSentence === "string" ? body.sourceSentence.trim() : "";

    if (!text || !/[\u3400-\u9fff]/.test(text)) {
      return jsonError("Please select Chinese text.");
    }

    if (text.length > 400) {
      return jsonError("Please select a shorter passage.");
    }

    const ai = getAiClient();
    if (!ai) {
      return jsonError(
        "AI is not configured. Add OPENAI_API_KEY or DEEPSEEK_API_KEY to .env.local.",
        500,
      );
    }

    const completion = await ai.client.chat.completions.create({
      model: ai.model,
      temperature: 0.15,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: JSON.stringify({
            selectedText: text,
            sourceSentence,
            requiredJsonShape: {
              chinese: text,
              pinyin: "pinyin with tone marks",
              meaning: "short English meaning or translation",
              partOfSpeech: "part of speech if it is a word, otherwise empty string",
              explanation: "one or two simple English sentences",
              hsk: "HSK level if possible",
              isSentence: "boolean",
              example: "short example if useful",
            },
          }),
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return jsonError("The AI response was empty. Please try again.", 502);
    }

    const translation = parseJsonPayload<SelectionTranslation>(content);
    return NextResponse.json(translation);
  } catch (error) {
    console.error("Selection translation failed:", error);
    return jsonError("Selection translation failed. Please try again.", 500);
  }
}
