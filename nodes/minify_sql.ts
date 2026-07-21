import { SqlStatementInput, MinifySqlOutput, SqlParseError } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { normalizeDialect, safeParse, getParser } from './sql_helpers';

/**
 * Parses a SQL statement (or multi-statement script) and re-serializes it
 * through node-sql-parser's own AST-to-SQL writer, producing a compact,
 * whitespace-minimal canonical form under the given dialect — the parse
 * step is what guarantees the output is a faithful, single-line
 * re-rendering rather than a naive whitespace-stripping regex. On a syntax
 * error, returns a structured SqlParseError instead of guessing.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function minifySql(ax: AxiomContext, input: SqlStatementInput): MinifySqlOutput {
  const out = new MinifySqlOutput();
  const sql = input.getSql() || '';
  const dialect = normalizeDialect(input.getDialect());

  const result = safeParse(sql, dialect);
  if (!result.ok) {
    out.setValid(false);
    out.setError(result.error);
    return out;
  }

  try {
    const parser = getParser();
    const minified = parser.sqlify(result.ast, { database: dialect } as any);
    out.setValid(true);
    out.setMinifiedSql(minified);
    return out;
  } catch (err) {
    ax.log.warn('minifySql: sqlify failed on a successfully-parsed AST', { dialect, message: (err as Error).message });
    const e = new SqlParseError();
    e.setMessage('failed to re-serialize parsed SQL: ' + (err as Error).message);
    e.setLine(0);
    e.setColumn(0);
    e.setOffset(-1);
    out.setValid(false);
    out.setError(e);
    return out;
  }
}
