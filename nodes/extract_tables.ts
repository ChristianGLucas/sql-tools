import { SqlStatementInput, ExtractTablesOutput, TableRef } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { normalizeDialect, safeParse, getParser } from './sql_helpers';

/**
 * Extracts every table node-sql-parser's `tableList` visits in a SQL
 * statement (or multi-statement script) — across SELECT/INSERT/UPDATE/
 * DELETE, including tables inside subqueries and JOINs — reporting the
 * clause it was visited in and its database qualifier (empty when the SQL
 * didn't qualify it). On a syntax error, returns a structured SqlParseError
 * instead of guessing.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractTables(ax: AxiomContext, input: SqlStatementInput): ExtractTablesOutput {
  const out = new ExtractTablesOutput();
  const sql = input.getSql() || '';
  const dialect = normalizeDialect(input.getDialect());

  // Validate the input parses to at least one real statement (safeParse's
  // bounds/empty/degenerate-input checks) before calling tableList, which
  // has its own (looser) tolerance for degenerate input.
  const validated = safeParse(sql, dialect);
  if (!validated.ok) {
    out.setValid(false);
    out.setError(validated.error);
    return out;
  }

  const parser = getParser();
  const entries: string[] = parser.tableList(sql, { database: dialect } as any);
  for (const entry of entries) {
    const first = entry.indexOf('::');
    const second = first >= 0 ? entry.indexOf('::', first + 2) : -1;
    if (first < 0 || second < 0) continue;
    const operation = entry.slice(0, first);
    const database = entry.slice(first + 2, second);
    const table = entry.slice(second + 2);
    const ref = new TableRef();
    ref.setOperation(operation);
    ref.setDatabase(database === 'null' ? '' : database);
    ref.setTable(table);
    out.addTables(ref);
  }

  out.setValid(true);
  return out;
}
