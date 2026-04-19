import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set");
  return new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey });
}

export async function POST(req: NextRequest) {
  try {
    const { input } = await req.json();
    if (!input?.trim()) {
      return NextResponse.json({ error: "Input is required." }, { status: 400 });
    }

    const client = getClient();

    const systemPrompt = `You are an expert HR and performance management AI. Given employee data including OKRs, project outcomes, peer feedback (anonymized), and manager notes, generate a comprehensive, fair, and actionable performance review.

Structure the review as:

# Performance Review: [Employee Name / Title]
## Period: [Time Period]

### 1. Overall Performance Rating (1-5 scale with label: Needs Improvement / Meets Expectations / Exceeds Expectations / Outstanding)

### 2. Key Accomplishments
- List 3-5 specific, measurable accomplishments from the period
- Connect each to business impact where possible

### 3. Goals Achievement Analysis
- OKR/KPI progress summary
- What was achieved vs. what was not

### 4. Competency Assessment
- Technical skills (rating + evidence)
- Collaboration & teamwork
- Communication
- Leadership & initiative
- Innovation

### 5. Areas for Growth
- Be constructive and specific
- Avoid clichés

### 6. Peer Feedback Synthesis (Anonymized)
- Summarize themes from peer feedback
- Do not identify individuals

### 7. Development Plan
- Specific, time-bound development goals for next period
- Suggested learning resources or actions

### 8. Manager Narrative Summary
- 2-3 paragraph overall assessment in professional language

Write in a fair, balanced, and professional tone. Avoid generic phrases.`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: input },
      ],
      temperature: 0.6,
      max_tokens: 2500,
    });

    const result = completion.choices[0]?.message?.content || "No result generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
