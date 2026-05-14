import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit, getAiClient, jsonError } from "@/lib/ai-server";
import { requireApiAuth } from "@/lib/auth";

export const runtime = "nodejs";

const systemPrompt = `You are an AI Chinese reading tutor for English-speaking learners.
Answer the user's question about the selected Chinese sentence.
Be concise, practical, and focused on this sentence.
Do not include markdown tables.`;

export async function POST(request: NextRequest) {
  const authError = await requireApiAuth(request);
  if (authError) return authError;

  const rateLimit = enforceRateLimit(request, 50);
  if (rateLimit) return rateLimit;

  try {
    const body = (await request.json()) as {
      sentence?: unknown;
      question?: unknown;
      context?: unknown;
      analysis?: unknown;
    };

    const sentence = typeof body.sentence === "string" ? body.sentence.trim() : "";
    const question = typeof body.question === "string" ? body.question.trim() : "";
    const context = typeof body.context === "string" ? body.context.trim() : "";

    if (!sentence || !question) {
      return jsonError("Please provide a sentence and a question.");
    }

    if (question.length > 600) {
      return jsonError("Please ask a shorter question.");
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
      temperature: 0.25,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: JSON.stringify({
            sentence,
            question,
            nearbyPdfContext: context,
            currentAnalysis: body.analysis ?? null,
          }),
        },
      ],
    });

    const answer = completion.choices[0]?.message?.content?.trim();
    if (!answer) {
      return jsonError("The AI response was empty. Please try again.", 502);
    }

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Ask sentence failed:", error);
    return jsonError("AI tutor question failed. Please try again.", 500);
  }
}
