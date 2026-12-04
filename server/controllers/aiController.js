import { z } from 'zod';
import { logActivity } from '../services/activityLogger.js';

const analyzeSchema = z.object({
  jobDescription: z.string().trim().min(20, 'Please provide at least 20 characters').max(8000),
  userSkills: z.array(z.string()).optional(),
});

const DEFAULT_STACK = [
  'React',
  'Node.js',
  'Express',
  'PostgreSQL',
  'Supabase',
  'Tailwind',
  'JavaScript',
  'TypeScript',
  'REST API',
  'Git',
];

function deterministicFallback(text, userSkills = DEFAULT_STACK) {
  const lower = text.toLowerCase();
  const matched = userSkills.filter((s) => lower.includes(s.toLowerCase()));
  const missing = ['Docker', 'Kubernetes', 'AWS', 'GraphQL', 'Redis', 'CI/CD']
    .filter((s) => lower.includes(s.toLowerCase()))
    .slice(0, 4);

  const score = Math.min(95, 52 + matched.length * 9);
  return {
    provider: 'local-analyzer',
    score,
    matched,
    missing,
    summary: `Matched ${matched.length} core skills from your stack.`,
  };
}

export const analyzeJobDescription = async (req, res) => {
  const parsed = analyzeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
  }

  const { jobDescription, userSkills } = parsed.data;
  const apiKey = process.env.GEMINI_API_KEY;

  logActivity({
    userId: req.user.id,
    action: 'AI_JOB_ANALYZED',
    resourceType: 'ai',
    ipAddress: req.ip,
  });

  if (!apiKey) {
    return res.json(deterministicFallback(jobDescription, userSkills));
  }

  try {
    const prompt = `Analyze this job description for a Full-Stack Developer (React, Node.js, Express, PostgreSQL, Supabase, Tailwind). Return strict JSON with keys: score (number 0-100), matched (string array), missing (string array), summary (1 short sentence).\n\nJob Description:\n${jobDescription}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (!response.ok) {
      return res.json(deterministicFallback(jobDescription, userSkills));
    }

    const json = await response.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const result = JSON.parse(rawText);

    return res.json({
      provider: 'gemini',
      score: Number(result.score) || 75,
      matched: Array.isArray(result.matched) ? result.matched : [],
      missing: Array.isArray(result.missing) ? result.missing : [],
      summary: result.summary || 'Analysis complete.',
    });
  } catch {
    return res.json(deterministicFallback(jobDescription, userSkills));
  }
};
