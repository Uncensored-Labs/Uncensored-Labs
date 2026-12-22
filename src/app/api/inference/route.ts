import { NextResponse } from "next/server";
import { z } from "zod";
export const maxDuration = 60;
const schema = z.object({
  model: z.string().min(1).max(200),
  prompt: z.string().min(1).max(24000),
  apiKey: z.string().min(10).max(512),
});
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return NextResponse.json({ error: "Origin mismatch" }, { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > 40000)
    return NextResponse.json({ error: "Request too large" }, { status: 413 });
  try {
    const raw = await request.text();
    if (raw.length > 40000)
      return NextResponse.json({ error: "Request too large" }, { status: 413 });
    const parsed = schema.safeParse(JSON.parse(raw));
    if (!parsed.success)
      return NextResponse.json(
        {
          error:
            "Choose a model, enter a prompt and provide your OpenRouter API key.",
        },
        { status: 400 },
      );
    const { model, prompt, apiKey } = parsed.data;
    const upstream = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "X-Title": "snarkapi",
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          max_tokens: 2048,
          stream: false,
        }),
        signal: AbortSignal.timeout(55000),
      },
    );
    if (!upstream.ok)
      return NextResponse.json(
        {
          error:
            upstream.status === 401
              ? "The provider rejected this API key."
              : upstream.status === 402
                ? "Your OpenRouter account needs credits."
                : upstream.status === 429
                  ? "Provider rate limit reached. Try again shortly."
                  : "This model could not complete the request. Try another model.",
        },
        {
          status:
            upstream.status >= 400 && upstream.status < 500
              ? upstream.status
              : 502,
        },
      );
    const data = await upstream.json();
    const output = data.choices?.[0]?.message?.content;
    if (typeof output !== "string")
      return NextResponse.json(
        { error: "The provider returned no text output." },
        { status: 502 },
      );
    return NextResponse.json(
      { text: output, model: data.model, usage: data.usage },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to complete inference. Check your inputs or retry." },
      { status: 502 },
    );
  }
}
