import { AISummary, VisitLog } from '../types';

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';

export async function generateSummary(
  visit: VisitLog,
  apiKeyFromDevice: string
): Promise<AISummary> {
  // Reads from your .env file (EXPO_PUBLIC_ prefix makes it available in the app)
  // .env is gitignored so your key never reaches GitHub
  const envKey = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY ?? '';

  // Use env key if set, otherwise use whatever the user typed in the app
  const apiKey = (envKey && envKey !== 'your_key_here') ? envKey : apiKeyFromDevice;

  if (!apiKey || apiKey === 'your_key_here') {
    throw new Error(
      'API key not set. Add EXPO_PUBLIC_ANTHROPIC_API_KEY to your .env file, or enter the key in the app.'
    );
  }

  const response = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-5',
      max_tokens: 1024,
      messages: [{ role: 'user', content: buildPrompt(visit) }],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error((err as any)?.error?.message ?? `API error ${response.status}`);
  }

  const data = await response.json();
  const text: string = data.content?.[0]?.text ?? '';
  return parseSummaryJSON(text);
}

function buildPrompt(visit: VisitLog): string {
  return `You are a CRM assistant. Analyze these sales visit notes and return ONLY a JSON object — no markdown, no prose, no extra text.

Visit Details:
- Customer: ${visit.customerName}
- Contact: ${visit.contactPerson}
- Date: ${new Date(visit.visitDateTime).toLocaleDateString()}
- Outcome: ${visit.outcomeStatus}
- Raw Notes: ${visit.rawNotes}

Return EXACTLY this JSON structure (nothing else):
{
  "meetingSummary": "2-3 sentence executive summary of the meeting",
  "painPoints": ["pain point 1", "pain point 2"],
  "actionItems": ["action item 1", "action item 2"],
  "recommendedNextStep": "single concrete next action"
}`;
}

function parseSummaryJSON(text: string): AISummary {
  const clean = text.replace(/```json|```/g, '').trim();
  try {
    const parsed = JSON.parse(clean);
    return {
      meetingSummary: parsed.meetingSummary ?? '',
      painPoints: Array.isArray(parsed.painPoints) ? parsed.painPoints : [],
      actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
      recommendedNextStep: parsed.recommendedNextStep ?? '',
    };
  } catch {
    return {
      meetingSummary: text.slice(0, 300),
      painPoints: [],
      actionItems: [],
      recommendedNextStep: 'Review raw notes for details.',
    };
  }
}
