import test from 'node:test';
import assert from 'node:assert/strict';
import { AnalyticsService } from '../../services/AnalyticsService.js';
import { AiMatcherService, LocalKeywordStrategy } from '../../services/AiMatcherService.js';
import { jobCreateSchema, courseCreateSchema } from '../../validators/schemas.js';
import { demoGuard } from '../../middleware/demoGuard.js';
import { requireAdmin } from '../../middleware/admin.js';

test('AnalyticsService computes O(N) funnel & response rate accurately', () => {
  const jobs = [
    { status: 'Applied' },
    { status: 'Interview' },
    { status: 'Offer' },
    { status: 'Rejected' },
  ];
  const courses = [
    { status: 'Completed', progress_percent: 100 },
    { status: 'In-Progress', progress_percent: 50 },
  ];

  const summary = AnalyticsService.computeSummary(jobs, courses);
  assert.equal(summary.totalJobs, 4);
  assert.equal(summary.activeJobs, 3);
  assert.equal(summary.responseRate, 50); // (1 interview + 1 offer) / 4
  assert.equal(summary.completedCourses, 1);
  assert.equal(summary.avgCourseProgress, 75);
});

test('AiMatcherService LocalKeywordStrategy matches stack and scores within bounds', async () => {
  const service = new AiMatcherService(new LocalKeywordStrategy());
  const result = await service.analyze(
    'We need a Senior Engineer skilled in React, Node.js, PostgreSQL, and Docker.'
  );

  assert.equal(result.provider, 'local-analyzer');
  assert.ok(result.matched.includes('React'));
  assert.ok(result.matched.includes('Node.js'));
  assert.ok(result.missing.includes('Docker'));
  assert.ok(result.score >= 52 && result.score <= 95);
});

test('Zod schemas reject javascript: XSS URLs', () => {
  const badJob = jobCreateSchema.safeParse({
    title: 'Engineer',
    company: 'Acme',
    apply_link: 'javascript:alert(1)',
  });
  assert.equal(badJob.success, false);

  const badCourse = courseCreateSchema.safeParse({
    title: 'Security 101',
    platform: 'Udemy',
    course_url: 'javascript:void(0)',
  });
  assert.equal(badCourse.success, false);
});

test('demoGuard blocks mutations for DEMO role and allows GET', () => {
  let nextCalled = false;
  demoGuard({ profile: { role: 'DEMO' }, method: 'GET' }, {}, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);

  let statusCode = null;
  demoGuard(
    { profile: { role: 'DEMO' }, method: 'POST' },
    { status: (code) => ({ json: () => { statusCode = code; } }) },
    () => {}
  );
  assert.equal(statusCode, 403);
});

test('requireAdmin blocks non-ADMIN roles with 403', () => {
  let statusCode = null;
  requireAdmin(
    { profile: { role: 'USER' } },
    { status: (code) => ({ json: () => { statusCode = code; } }) },
    () => {}
  );
  assert.equal(statusCode, 403);
});
