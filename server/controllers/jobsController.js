import { supabaseAdmin } from '../db.js';
import { JobRepository } from '../repositories/JobRepository.js';
import { jobCreateSchema, jobUpdateSchema } from '../validators/schemas.js';
import { logActivity } from '../services/activityLogger.js';

const jobRepo = new JobRepository(supabaseAdmin);

export const listJobs = async (req, res) => {
  try {
    const data = await jobRepo.findFilteredByUser(req.user.id, req.query);
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getJob = async (req, res) => {
  try {
    const data = await jobRepo.findByIdForUser(req.params.id, req.user.id);
    if (!data) return res.status(404).json({ error: 'Job not found' });
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const createJob = async (req, res) => {
  const parsed = jobCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid job payload' });
  }

  try {
    const data = await jobRepo.createForUser(req.user.id, parsed.data);
    logActivity({
      userId: req.user.id,
      action: 'JOB_CREATED',
      resourceType: 'job',
      resourceId: data.id,
      ipAddress: req.ip,
      metadata: { company: data.company, status: data.status },
    });
    res.status(201).json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const updateJob = async (req, res) => {
  const parsed = jobUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid job update' });
  }

  try {
    const data = await jobRepo.updateForUser(req.params.id, req.user.id, parsed.data);
    logActivity({
      userId: req.user.id,
      action: 'JOB_UPDATED',
      resourceType: 'job',
      resourceId: data.id,
      ipAddress: req.ip,
      metadata: { status: data.status },
    });
    res.json(data);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

export const deleteJob = async (req, res) => {
  try {
    await jobRepo.deleteForUser(req.params.id, req.user.id);
    logActivity({
      userId: req.user.id,
      action: 'JOB_DELETED',
      resourceType: 'job',
      resourceId: req.params.id,
      severity: 'WARN',
      ipAddress: req.ip,
    });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
