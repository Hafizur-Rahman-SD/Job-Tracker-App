import { z } from 'zod';

const safeHttpUrl = z
  .string()
  .trim()
  .url('Must be a valid URL')
  .refine((u) => u.startsWith('http://') || u.startsWith('https://'), {
    message: 'URL must start with http:// or https://',
  });

const optionalUrl = z.preprocess(
  (v) => (v === '' || v === null || v === undefined ? null : v),
  safeHttpUrl.nullable().optional()
);

const optionalDate = z.preprocess(
  (v) => (v === '' || v === null || v === undefined ? null : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD').nullable().optional()
);

export const jobCreateSchema = z.object({
  title: z.string().trim().min(1, 'Job title is required').max(150),
  company: z.string().trim().min(1, 'Company is required').max(150),
  position: z.string().trim().max(150).nullable().optional(),
  status: z
    .enum(['Wishlist', 'Applied', 'Screening', 'Interview', 'Offer', 'Rejected'])
    .default('Applied'),
  salary_note: z.string().trim().max(100).nullable().optional(),
  source: z.string().trim().max(100).nullable().optional(),
  cv_version: z.string().trim().max(150).nullable().optional(),
  apply_link: optionalUrl,
  date_applied: optionalDate,
  follow_up_date: optionalDate,
  note: z.string().trim().max(2000).nullable().optional(),
});

export const jobUpdateSchema = jobCreateSchema.partial();

export const interviewCreateSchema = z.object({
  job_id: z.string().uuid('Valid job_id is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  time: z.string().trim().max(20).nullable().optional(),
  round_type: z.enum(['HR', 'Technical', 'System Design', 'Final']).default('Technical'),
  address: z.string().trim().max(300).nullable().optional(),
  email: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : v),
    z.string().trim().email('Invalid email').nullable().optional()
  ),
  notes: z.string().trim().max(1500).nullable().optional(),
});

export const interviewUpdateSchema = interviewCreateSchema.partial();

export const courseCreateSchema = z.object({
  title: z.string().trim().min(1, 'Course title is required').max(200),
  platform: z.string().trim().min(1, 'Platform is required').max(100),
  course_url: optionalUrl,
  certificate_url: optionalUrl,
  status: z.enum(['Planned', 'In-Progress', 'Completed']).default('In-Progress'),
  progress_percent: z.number().int().min(0).max(100).default(0),
  start_date: optionalDate,
  end_date: optionalDate,
  notes: z.string().trim().max(2000).nullable().optional(),
});

export const courseUpdateSchema = courseCreateSchema.partial();
