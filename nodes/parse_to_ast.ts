import { SqlStatementInput, ParseToAstOutput } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { normalizeDialect, safeParse } from './sql_helpers';

/**
 * Parses a SQL statement (or multi-statement script) into its full
 * node-sql-parser abstract syntax tree, serialized as JSON text. The
 * result is always a JSON array — one element per statement — even for a
 * single-statement input, so callers never need to branch on shape. On a
 * syntax error, returns a structured SqlParseError instead of guessing.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function parseToAst(ax: AxiomContext, input: SqlStatementInput): ParseToAstOutput {
  const out = new ParseToAstOutput();
  const sql = input.getSql() || '';
  const dialect = normalizeDialect(input.getDialect());

  const result = safeParse(sql, dialect);
  if (!result.ok) {
    out.setValid(false);
    out.setError(result.error);
    return out;
  }

  out.setValid(true);
  out.setAstJson(JSON.stringify(result.ast));
  return out;
}
