import { z } from 'zod';
import { logActivity } from '../services/activityLogger.js';
import { AiMatcherService, GeminiMatcherStrategy } from '../services/AiMatcherService.js';

const analyzeSchema = z.object({
  jobDescription: z.string().trim().min(20, 'Please provide at least 20 characters').max(8000),
  userSkills: z.array(z.string()).optional(),
});

const matcherService = new AiMatcherService(
  new GeminiMatcherStrategy(process.env.GEMINI_API_KEY)
);

export const analyzeJobDescription = async (req, res) => {
  const parsed = analyzeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
  }

  logActivity({
    userId: req.user.id,
    action: 'AI_JOB_ANALYZED',
    resourceType: 'ai',
    ipAddress: req.ip,
  });

  const result = await matcherService.analyze(
    parsed.data.jobDescription,
    parsed.data.userSkills
  );
  res.json(result);
};
