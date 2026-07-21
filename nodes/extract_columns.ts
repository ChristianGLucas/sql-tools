import { SqlStatementInput, ExtractColumnsOutput, ColumnRef } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { normalizeDialect, safeParse, getParser } from './sql_helpers';

/**
 * Extracts every column node-sql-parser's `columnList` visits in a SQL
 * statement (or multi-statement script), reporting the clause it was
 * visited in and its owning table (empty when the parser couldn't resolve
 * it unambiguously). A bare `*` or `t.*` projection is reported with
 * column "*". On a syntax error, returns a structured SqlParseError
 * instead of guessing.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractColumns(ax: AxiomContext, input: SqlStatementInput): ExtractColumnsOutput {
  const out = new ExtractColumnsOutput();
  const sql = input.getSql() || '';
  const dialect = normalizeDialect(input.getDialect());

  const validated = safeParse(sql, dialect);
  if (!validated.ok) {
    out.setValid(false);
    out.setError(validated.error);
    return out;
  }

  const parser = getParser();
  const entries: string[] = parser.columnList(sql, { database: dialect } as any);
  for (const entry of entries) {
    const first = entry.indexOf('::');
    const second = first >= 0 ? entry.indexOf('::', first + 2) : -1;
    if (first < 0 || second < 0) continue;
    const operation = entry.slice(0, first);
    const table = entry.slice(first + 2, second);
    const column = entry.slice(second + 2);
    const ref = new ColumnRef();
    ref.setOperation(operation);
    ref.setTable(table === 'null' ? '' : table);
    ref.setColumn(column === '(.*)' ? '*' : column);
    out.addColumns(ref);
  }

  out.setValid(true);
  return out;
}
