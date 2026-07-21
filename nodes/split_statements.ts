import { SqlStatementInput, SplitStatementsOutput } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { normalizeDialect, safeParse, buildParseError, splitTopLevelStatements } from './sql_helpers';

/**
 * Splits a multi-statement SQL script (semicolon-separated) into its
 * individual statements. Each returned entry is the exact original source
 * substring for that statement (trimmed, trailing semicolon excluded) — not
 * a re-rendering — found by scanning for top-level semicolons (ones outside
 * a quoted string/identifier or a comment, so e.g. a semicolon inside a
 * string literal never causes a false split). A single-statement input
 * returns a one-element result. If the script does not parse cleanly under
 * the given dialect, or contains a construct (such as a stored-procedure
 * body) whose internal semicolons can't be reliably told apart from
 * statement terminators, returns a structured SqlParseError instead of
 * guessing at a split.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function splitStatements(ax: AxiomContext, input: SqlStatementInput): SplitStatementsOutput {
  const out = new SplitStatementsOutput();
  const sql = input.getSql() || '';
  const dialect = normalizeDialect(input.getDialect());

  // Parse first: this both validates the script under the requested
  // dialect (bounds, empty/degenerate input, real syntax errors) and gives
  // an authoritative statement count to cross-check the scan against.
  const parsed = safeParse(sql, dialect);
  if (!parsed.ok) {
    out.setValid(false);
    out.setError(parsed.error);
    return out;
  }

  try {
    const statements = splitTopLevelStatements(sql, parsed.ast.length);
    for (const stmt of statements) out.addStatements(stmt);
    out.setValid(true);
    out.setCount(statements.length);
    return out;
  } catch (err) {
    out.setValid(false);
    out.setError(buildParseError(err));
    return out;
  }
}
