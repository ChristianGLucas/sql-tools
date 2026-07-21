import { SqlStatementInput, IdentifyStatementTypeOutput } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { normalizeDialect, safeParse } from './sql_helpers';

/**
 * Parses a SQL statement and reports its statement kind, as determined by
 * node-sql-parser's grammar — e.g. "select", "insert", "update", "delete",
 * "create", "alter", "drop", "truncate". When the input contains multiple
 * semicolon-separated statements, only the first statement's type is
 * reported (use SplitStatements first to classify each one individually).
 * On a syntax error, returns a structured SqlParseError instead of guessing.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function identifyStatementType(ax: AxiomContext, input: SqlStatementInput): IdentifyStatementTypeOutput {
  const out = new IdentifyStatementTypeOutput();
  const sql = input.getSql() || '';
  const dialect = normalizeDialect(input.getDialect());

  const result = safeParse(sql, dialect);
  if (!result.ok) {
    out.setValid(false);
    out.setError(result.error);
    return out;
  }

  out.setValid(true);
  out.setStatementType(String(result.ast[0].type || ''));
  return out;
}
