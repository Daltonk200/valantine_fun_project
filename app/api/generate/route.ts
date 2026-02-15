import { NextRequest, NextResponse } from "next/server";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

const VALENTINE_GUIDE = `Write a deeply emotional, heartfelt love message for a Valentine.
Use this style and tone as inspiration (but write something fresh and unique each time):

"From the very first moment, I knew you were different.
Every laugh, every look, every quiet moment together...
It all means the world to me.
You are my favorite notification,
my best good morning,
and my reason to smile for absolutely no reason.
I love you more than words on a screen could ever say."

Rules:
- Write 6 to 8 short emotional lines, each on its own line
- Make it personal, warm, and genuine
- Use 1 or 2 tasteful emojis max (at the very end only)
- NEVER use em dashes or the character —
- Do NOT use quotation marks around the message
- Each line should be a separate sentence or phrase
- Keep it romantic but not cheesy
- Make each generation feel unique and alive`;

const BIRTHDAY_GUIDE = `Write a deeply emotional, heartfelt birthday message for someone very special.
Use this style and tone as inspiration (but write something fresh and unique each time):

"On this special day, I want you to know something.
You are genuinely incredible.
You light up every room you walk into,
you make everyone around you better,
and the world is more beautiful because you exist.
Happy birthday to the most amazing person I know.
Here's to another year of you being extraordinary."

Rules:
- Write 6 to 8 short emotional lines, each on its own line
- Make it personal, warm, and celebratory
- Use 1 or 2 tasteful emojis max (at the very end only)
- NEVER use em dashes or the character —
- Do NOT use quotation marks around the message
- Each line should be a separate sentence or phrase
- Keep it heartfelt but not over the top
- Make each generation feel unique and alive`;

export async function POST(req: NextRequest) {
    if (!OPENROUTER_API_KEY) {
        return NextResponse.json(
            { error: "OPENROUTER_API_KEY not set" },
            { status: 500 }
        );
    }

    try {
        const { mode } = await req.json();
        const prompt = mode === "birthday" ? BIRTHDAY_GUIDE : VALENTINE_GUIDE;

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${OPENROUTER_API_KEY}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "https://nuclear-combo.vercel.app",
                "X-Title": "Nuclear Combo",
            },
            body: JSON.stringify({
                model: "qwen/qwen3-vl-235b-a22b-thinking",
                messages: [
                    {
                        role: "system",
                        content:
                            "You are a deeply emotional poet who writes short, powerful love and birthday messages. You write each line on a new line. You NEVER use em dashes (—). You never wrap text in quotes. You keep it real, warm, and alive.",
                    },
                    {
                        role: "user",
                        content: prompt,
                    },
                ],
                temperature: 0.9,
                max_tokens: 300,
            }),
        });

        if (!response.ok) {
            const errText = await response.text();
            console.error("OpenRouter error:", errText);
            return NextResponse.json(
                { error: "OpenRouter API error", detail: errText },
                { status: response.status }
            );
        }

        const data = await response.json();
        const rawText: string =
            data.choices?.[0]?.message?.content?.trim() ?? "";

        // Split into lines + clean up
        const lines = rawText
            .split("\n")
            .map((l: string) => l.trim())
            .filter((l: string) => l.length > 0)
            // Remove any stray em dashes that slipped through
            .map((l: string) => l.replace(/—/g, ",").replace(/–/g, ","));

        return NextResponse.json({ lines });
    } catch (err) {
        console.error("Generate error:", err);
        return NextResponse.json(
            { error: "Failed to generate message" },
            { status: 500 }
        );
    }
}
