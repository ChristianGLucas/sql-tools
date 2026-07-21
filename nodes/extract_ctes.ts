import { SqlStatementInput, ExtractCtesOutput, CteInfo } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { normalizeDialect, safeParse, getParser } from './sql_helpers';

interface WithItem {
  name?: { value?: string };
  columns?: Array<{ column?: string }> | null;
  stmt?: { ast?: any; tableList?: string[] };
}

function tableNameFromEntry(entry: string): string | null {
  const last = entry.lastIndexOf('::');
  if (last < 0) return null;
  return entry.slice(last + 2);
}

/**
 * Extracts every CTE (Common Table Expression) defined by a statement's
 * WITH clause: its name, its explicit column-alias list (from
 * `WITH name(col1, col2) AS (...)`, empty when not given), its body
 * re-rendered as SQL text, and the tables the body references. A statement
 * with no WITH clause returns an empty list, not an error. When the input
 * has multiple statements, only the first is considered (use
 * SplitStatements first to process each individually). On a syntax error,
 * returns a structured SqlParseError instead of guessing.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractCtes(ax: AxiomContext, input: SqlStatementInput): ExtractCtesOutput {
  const out = new ExtractCtesOutput();
  const sql = input.getSql() || '';
  const dialect = normalizeDialect(input.getDialect());

  const result = safeParse(sql, dialect);
  if (!result.ok) {
    out.setValid(false);
    out.setError(result.error);
    return out;
  }

  const stmt = result.ast[0];
  const withClause = stmt && (stmt as { with?: unknown }).with;
  out.setValid(true);
  if (!Array.isArray(withClause)) {
    return out;
  }

  const parser = getParser();
  for (const item of withClause as WithItem[]) {
    const cte = new CteInfo();
    cte.setName((item.name && item.name.value) || '');
    if (Array.isArray(item.columns)) {
      for (const col of item.columns) {
        if (col && typeof col.column === 'string') cte.addColumns(col.column);
      }
    }
    if (item.stmt && item.stmt.ast) {
      try {
        cte.setBodySql(parser.sqlify(item.stmt.ast, { database: dialect } as any));
      } catch {
        cte.setBodySql('');
      }
    }
    if (item.stmt && Array.isArray(item.stmt.tableList)) {
      for (const entry of item.stmt.tableList) {
        const table = tableNameFromEntry(entry);
        if (table) cte.addReferencedTables(table);
      }
    }
    out.addCtes(cte);
  }

  return out;
}
