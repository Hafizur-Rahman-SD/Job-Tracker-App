import { supabaseAdmin } from '../db.js';
import { InterviewRepository } from '../repositories/InterviewRepository.js';
import { JobRepository } from '../repositories/JobRepository.js';
import { interviewCreateSchema, interviewUpdateSchema } from '../validators/schemas.js';
import { logActivity } from '../services/activityLogger.js';

const interviewRepo = new InterviewRepository(supabaseAdmin);
const jobRepo = new JobRepository(supabaseAdmin);

export const listInterviews = async (req, res) => {
  try {
    const data = await interviewRepo.findAllWithJobMeta(req.user.id);
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const createInterview = async (req, res) => {
  const parsed = interviewCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid interview payload' });
  }

  try {
    const jobOwner = await jobRepo.findByIdForUser(parsed.data.job_id, req.user.id, 'id, title, company');
    if (!jobOwner) {
      return res.status(404).json({ error: 'Linked job not found or unauthorized' });
    }

    const data = await interviewRepo.createForUser(req.user.id, parsed.data);
    logActivity({
      userId: req.user.id,
      action: 'INTERVIEW_SCHEDULED',
      resourceType: 'interview',
      resourceId: data.id,
      ipAddress: req.ip,
      metadata: { job_id: data.job_id, round_type: data.round_type },
    });

    res.status(201).json({
      ...data,
      job_title: jobOwner.title,
      company: jobOwner.company,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const updateInterview = async (req, res) => {
  const parsed = interviewUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid interview update' });
  }

  try {
    const data = await interviewRepo.updateForUser(req.params.id, req.user.id, parsed.data);
    res.json(data);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

export const deleteInterview = async (req, res) => {
  try {
    await interviewRepo.deleteForUser(req.params.id, req.user.id);
    logActivity({
      userId: req.user.id,
      action: 'INTERVIEW_DELETED',
      resourceType: 'interview',
      resourceId: req.params.id,
      ipAddress: req.ip,
    });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
