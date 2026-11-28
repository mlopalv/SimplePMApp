/** SQL access for projects. Works in cents and snake_case; the service converts for the API. */
export function projectRepository(db) {
  const stmts = {
    list: db.prepare('SELECT * FROM projects ORDER BY name COLLATE NOCASE, id'),
    get: db.prepare('SELECT * FROM projects WHERE id = ?'),
    insert: db.prepare(`INSERT INTO projects (name, scope_description, budget_baseline_cents, budget_executed_cents)
                        VALUES (@name, @scopeDescription, @budgetBaselineCents, @budgetExecutedCents)`),
    update: db.prepare(`UPDATE projects SET name = @name, scope_description = @scopeDescription,
                          budget_baseline_cents = @budgetBaselineCents, budget_executed_cents = @budgetExecutedCents,
                          updated_at = strftime('%Y-%m-%dT%H:%M:%S', 'now', 'localtime')
                        WHERE id = @id`),
    remove: db.prepare('DELETE FROM projects WHERE id = ?'),
  };
  return {
    list: () => stmts.list.all(),
    get: (id) => stmts.get.get(id),
    insert: (value) => Number(stmts.insert.run(value).lastInsertRowid),
    update: (id, value) => stmts.update.run({ ...value, id }).changes > 0,
    remove: (id) => stmts.remove.run(id).changes > 0,
  };
}
