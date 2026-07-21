import { SqlStatementInput, ValidateSyntaxOutput } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { normalizeDialect, safeParse } from './sql_helpers';

/**
 * Validates that a SQL statement (or multi-statement script) is
 * syntactically well-formed under a given dialect. On success returns
 * valid=true with no error. On failure — a real syntax error, or
 * degenerate input with no parseable statement — returns valid=false and a
 * structured SqlParseError with a line/column/offset location when the
 * parser could determine one.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function validateSyntax(ax: AxiomContext, input: SqlStatementInput): ValidateSyntaxOutput {
  const out = new ValidateSyntaxOutput();
  const sql = input.getSql() || '';
  const dialect = normalizeDialect(input.getDialect());

  const result = safeParse(sql, dialect);
  if (!result.ok) {
    out.setValid(false);
    out.setError(result.error);
    return out;
  }

  out.setValid(true);
  return out;
}
