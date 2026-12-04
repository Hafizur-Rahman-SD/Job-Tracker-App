import { BaseRepository } from './BaseRepository.js';

export class InterviewRepository extends BaseRepository {
  constructor(dbClient) {
    super(dbClient, 'interviews', 'date', true);
  }

  async findAllWithJobMeta(userId) {
    const data = await this.findAllByUser(userId, '*, jobs(title, company)');
    return data.map((iv) => ({
      ...iv,
      job_title: iv.jobs?.title || null,
      company: iv.jobs?.company || null,
    }));
  }
}
