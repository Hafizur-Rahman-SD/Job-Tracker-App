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

const MARKET_KEYWORDS = ['Docker', 'Kubernetes', 'AWS', 'GraphQL', 'Redis', 'CI/CD', 'Next.js'];

/**
 * Strategy Pattern for Job Description Skill Matching
 */
export class LocalKeywordStrategy {
  async analyze(jobDescription, userSkills = DEFAULT_STACK) {
    // Tokenize into normalized Set for O(1) lookups
    const lowerText = jobDescription.toLowerCase();
    const tokens = new Set(lowerText.split(/[^a-z0-9.+/#-]+/).filter(Boolean));

    const hasSkill = (skill) => {
      const s = skill.toLowerCase();
      return tokens.has(s) || lowerText.includes(s);
    };

    const matched = userSkills.filter(hasSkill);
    const missing = MARKET_KEYWORDS.filter(hasSkill).slice(0, 4);
    const score = Math.min(95, 52 + matched.length * 9);

    return {
      provider: 'local-analyzer',
      score,
      matched,
      missing,
      summary: `Matched ${matched.length} core skills from your stack.`,
    };
  }
}

export class GeminiMatcherStrategy {
  constructor(apiKey, fallbackStrategy = new LocalKeywordStrategy()) {
    this.apiKey = apiKey;
    this.fallback = fallbackStrategy;
  }

  async analyze(jobDescription, userSkills = DEFAULT_STACK) {
    if (!this.apiKey) {
      return this.fallback.analyze(jobDescription, userSkills);
    }

    try {
      const prompt = `Analyze this job description for a Full-Stack Developer (${userSkills.join(', ')}). Return strict JSON with keys: score (number 0-100), matched (string array), missing (string array), summary (1 short sentence).\n\nJob Description:\n${jobDescription}`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${this.apiKey}`,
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
        return this.fallback.analyze(jobDescription, userSkills);
      }

      const json = await response.json();
      const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const result = JSON.parse(rawText);

      return {
        provider: 'gemini',
        score: Number(result.score) || 75,
        matched: Array.isArray(result.matched) ? result.matched : [],
        missing: Array.isArray(result.missing) ? result.missing : [],
        summary: result.summary || 'Analysis complete.',
      };
    } catch {
      return this.fallback.analyze(jobDescription, userSkills);
    }
  }
}

export class AiMatcherService {
  constructor(strategy) {
    this.strategy = strategy;
  }

  analyze(jobDescription, userSkills) {
    return this.strategy.analyze(jobDescription, userSkills);
  }
}
