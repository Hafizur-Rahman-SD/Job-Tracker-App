import { BaseRepository } from './BaseRepository.js';

export class JobRepository extends BaseRepository {
  constructor(dbClient) {
    super(dbClient, 'jobs', 'created_at', false);
  }

  async findFilteredByUser(userId, { status, search } = {}) {
    let query = this.db
      .from(this.table)
      .select('*')
      .eq('user_id', userId)
      .order(this.defaultOrderBy, { ascending: this.ascending });

    if (status && status !== 'ALL') {
      query = query.eq('status', status);
    }
    if (search) {
      query = query.or(`title.ilike.%${search}%,company.ilike.%${search}%`);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
  }
}
