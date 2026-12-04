import { BaseRepository } from './BaseRepository.js';

export class CourseRepository extends BaseRepository {
  constructor(dbClient) {
    super(dbClient, 'courses', 'created_at', false);
  }

  async findByStatus(userId, status) {
    let query = this.db
      .from(this.table)
      .select('*')
      .eq('user_id', userId)
      .order(this.defaultOrderBy, { ascending: this.ascending });

    if (status && status !== 'ALL') {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
  }
}
