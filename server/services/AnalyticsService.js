export const PIPELINE_STAGES = [
  'Wishlist',
  'Applied',
  'Screening',
  'Interview',
  'Offer',
  'Rejected',
];

/**
 * AnalyticsService (SRP + O(N) Map-based aggregation)
 */
export class AnalyticsService {
  static computeSummary(jobs = [], courses = []) {
    const stageCounts = new Map(PIPELINE_STAGES.map((s) => [s, 0]));

    for (const job of jobs) {
      const current = stageCounts.get(job.status) ?? 0;
      stageCounts.set(job.status, current + 1);
    }

    const totalJobs = jobs.length;
    const interviews = stageCounts.get('Interview') ?? 0;
    const offers = stageCounts.get('Offer') ?? 0;
    const responseRate =
      totalJobs > 0 ? Math.round(((interviews + offers) / totalJobs) * 100) : 0;

    let completedCourses = 0;
    let progressSum = 0;
    for (const course of courses) {
      if (course.status === 'Completed') completedCourses++;
      progressSum += Number(course.progress_percent) || 0;
    }

    const avgCourseProgress =
      courses.length > 0 ? Math.round(progressSum / courses.length) : 0;

    return {
      totalJobs,
      activeJobs: totalJobs - (stageCounts.get('Rejected') ?? 0),
      responseRate,
      stageBreakdown: Object.fromEntries(stageCounts),
      totalCourses: courses.length,
      completedCourses,
      avgCourseProgress,
    };
  }
}
