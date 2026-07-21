import { DetectDialectInput, DetectDialectOutput, DialectAttempt } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { checkInputBounds, normalizeDialect, buildParseError, getParser, SUPPORTED_DIALECTS } from './sql_helpers';

/**
 * Attempts to parse a SQL statement under a set of candidate dialects (or,
 * when candidate_dialects is empty, every dialect this package supports)
 * and reports which ones accept it, plus the individual result — valid or
 * a structured parse error — for every dialect tried. This is a best-effort
 * signal, not a claim of certainty: many statements parse validly under
 * several dialects at once (e.g. plain ANSI SQL), and matching under a
 * dialect only means it's syntactically compatible, not that it is
 * semantically correct for that database.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function detectDialect(ax: AxiomContext, input: DetectDialectInput): DetectDialectOutput {
  const out = new DetectDialectOutput();
  const sql = input.getSql() || '';
  const requested = input.getCandidateDialectsList();
  const candidates = (requested && requested.length > 0 ? requested.map((d) => normalizeDialect(d)) : SUPPORTED_DIALECTS.slice());
  // De-duplicate while preserving order (aliases can collapse two requested
  // entries onto the same canonical dialect, e.g. "postgres" + "postgresql").
  const seen = new Set<string>();
  const uniqueCandidates = candidates.filter((d) => (seen.has(d) ? false : (seen.add(d), true)));

  let boundsErr: string | null = null;
  try {
    checkInputBounds(sql);
  } catch (err) {
    boundsErr = buildParseError(err).getMessage();
  }

  for (const dialect of uniqueCandidates) {
    const attempt = new DialectAttempt();
    attempt.setDialect(dialect);
    if (boundsErr !== null) {
      attempt.setValid(false);
      attempt.setErrorMessage(boundsErr);
      out.addAttempts(attempt);
      continue;
    }
    if (!SUPPORTED_DIALECTS.includes(dialect)) {
      attempt.setValid(false);
      attempt.setErrorMessage(`"${dialect}" is not a dialect this package supports`);
      out.addAttempts(attempt);
      continue;
    }
    try {
      const parser = getParser();
      parser.astify(sql, { database: dialect });
      attempt.setValid(true);
      out.addMatchingDialects(dialect);
    } catch (err) {
      attempt.setValid(false);
      attempt.setErrorMessage(buildParseError(err).getMessage());
    }
    out.addAttempts(attempt);
  }

  return out;
}
