/**
 * BaseRepository (OOP + DRY + DIP)
 * Encapsulates user-scoped CRUD operations against Supabase tables.
 */
export class BaseRepository {
  constructor(dbClient, tableName, defaultOrderBy = 'created_at', ascending = false) {
    if (!dbClient) throw new Error('dbClient is required');
    this.db = dbClient;
    this.table = tableName;
    this.defaultOrderBy = defaultOrderBy;
    this.ascending = ascending;
  }

  async findAllByUser(userId, selectColumns = '*') {
    const { data, error } = await this.db
      .from(this.table)
      .select(selectColumns)
      .eq('user_id', userId)
      .order(this.defaultOrderBy, { ascending: this.ascending });

    if (error) throw new Error(error.message);
    return data || [];
  }

  async findByIdForUser(id, userId, selectColumns = '*') {
    const { data, error } = await this.db
      .from(this.table)
      .select(selectColumns)
      .eq('id', id)
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  }

  async createForUser(userId, payload) {
    const { data, error } = await this.db
      .from(this.table)
      .insert({ ...payload, user_id: userId })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  async updateForUser(id, userId, updates) {
    const { data, error } = await this.db
      .from(this.table)
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  async deleteForUser(id, userId) {
    const { error } = await this.db
      .from(this.table)
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw new Error(error.message);
    return { success: true };
  }
}
