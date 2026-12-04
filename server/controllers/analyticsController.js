import { supabaseAdmin } from '../db.js';
import { JobRepository } from '../repositories/JobRepository.js';
import { CourseRepository } from '../repositories/CourseRepository.js';
import { AnalyticsService } from '../services/AnalyticsService.js';

const jobRepo = new JobRepository(supabaseAdmin);
const courseRepo = new CourseRepository(supabaseAdmin);

export const getSummary = async (req, res) => {
  try {
    const [jobs, courses] = await Promise.all([
      jobRepo.findAllByUser(req.user.id, 'id, status'),
      courseRepo.findAllByUser(req.user.id, 'id, status, progress_percent'),
    ]);

    const summary = AnalyticsService.computeSummary(jobs, courses);
    res.json(summary);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
