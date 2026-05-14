import { NextRequest, NextResponse } from "next/server";
import type { LearningMode, SentenceAnalysis } from "@/lib/types";
import { enforceRateLimit, getAiClient, jsonError, parseJsonPayload } from "@/lib/ai-server";
import { requireApiAuth } from "@/lib/auth";

export const runtime = "nodejs";

const systemPrompt = `You are a professional Chinese language teacher for English-speaking learners.
Analyze the given Chinese sentence clearly and accurately.
Return only valid JSON.
Do not include markdown.
Explain grammar in simple English.
Provide pinyin with tone marks.
Break down words accurately.
Estimate HSK difficulty level.
Keep the response concise and adapted to the requested learner mode.`;

const responseShape = {
  sentence: "The original Chinese sentence.",
  translation: "Natural English translation.",
  pinyin: "Full sentence pinyin with tone marks.",
  difficulty: {
    hsk: "HSK 1-6 or Advanced",
    level: "Beginner, Intermediate, or Advanced",
    reason: "Short reason based on vocabulary, grammar, register, or sentence structure.",
  },
  words: [
    {
      chinese: "Chinese word or phrase",
      word: "Same as chinese for backward compatibility",
      pinyin: "pinyin with tone marks",
      meaning: "English meaning",
      partOfSpeech: "part of speech",
      hsk: "HSK level if possible",
    },
  ],
  grammar: [
    {
      pattern: "Grammar pattern",
      explanation: "Simple English explanation",
      example: "Short example sentence",
    },
  ],
  sentenceStructure: "A concise sentence pattern.",
  examples: [
    {
      chinese: "Similar Chinese example sentence.",
      pinyin: "Example pinyin with tone marks.",
      english: "English translation.",
    },
  ],
  notes: "Usage, tone, or cultural notes if useful, otherwise an empty string.",
  culturalNotes: "Same as notes for backward compatibility.",
  modeSpecificExplanation: "Mode-appropriate explanation.",
};

export async function POST(request: NextRequest) {
  const authError = await requireApiAuth(request);
  if (authError) return authError;

  const rateLimit = enforceRateLimit(request, 40);
  if (rateLimit) return rateLimit;

  try {
    const body = (await request.json()) as {
      sentence?: unknown;
      targetLanguage?: unknown;
      mode?: unknown;
    };

    const sentence = typeof body.sentence === "string" ? body.sentence.trim() : "";
    const targetLanguage =
      typeof body.targetLanguage === "string" && body.targetLanguage.trim()
        ? body.targetLanguage.trim()
        : "English";
    const mode: LearningMode =
      body.mode === "intermediate" || body.mode === "advanced" ? body.mode : "beginner";

    if (!sentence) {
      return jsonError("Please provide a Chinese sentence to analyze.");
    }

    if (sentence.length > 1200) {
      return jsonError("Please select a shorter sentence.");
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
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: JSON.stringify({
            sentence,
            targetLanguage,
            learnerMode: mode,
            modeGuidance: {
              beginner: "Emphasize pinyin, word-by-word meaning, and simple grammar.",
              intermediate: "Emphasize natural translation, important grammar, key vocabulary, and examples.",
              advanced: "Emphasize tone, style, formality, rhetoric, synonyms, and native-like expression notes.",
            }[mode],
            requiredJsonShape: responseShape,
          }),
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return jsonError("The AI response was empty. Please try again.", 502);
    }

    const analysis = parseJsonPayload<SentenceAnalysis>(content);
    return NextResponse.json(analysis);
  } catch (error) {
    console.error("Sentence analysis failed:", error);
    return jsonError("Sentence analysis failed. Please try again in a moment.", 500);
  }
}
