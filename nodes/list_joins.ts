import { SqlStatementInput, ListJoinsOutput, JoinInfo } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { normalizeDialect, safeParse, getParser, exprToText } from './sql_helpers';

interface FromItem {
  table?: string;
  as?: string | null;
  join?: string;
  on?: unknown;
  using?: Array<{ value?: string }>;
  expr?: unknown;
}

/**
 * Lists every explicit JOIN (INNER/LEFT/RIGHT/FULL/CROSS/...) in a
 * statement's FROM clause: the joined table (or "(subquery)" when the
 * joined source is a derived table rather than a named table) and alias,
 * plus its ON condition rendered as SQL text, or its USING(...) columns
 * when the join used USING instead of ON. Implicit comma-joins
 * ("FROM a, b") are not reported — only syntax that used the JOIN keyword.
 * When the input has multiple statements, only the first is considered
 * (use SplitStatements first to process each individually). On a syntax
 * error, returns a structured SqlParseError instead of guessing.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function listJoins(ax: AxiomContext, input: SqlStatementInput): ListJoinsOutput {
  const out = new ListJoinsOutput();
  const sql = input.getSql() || '';
  const dialect = normalizeDialect(input.getDialect());

  const result = safeParse(sql, dialect);
  if (!result.ok) {
    out.setValid(false);
    out.setError(result.error);
    return out;
  }

  const stmt = result.ast[0];
  const from = stmt && (stmt as { from?: unknown }).from;
  out.setValid(true);
  if (!Array.isArray(from)) {
    return out;
  }

  const parser = getParser();
  for (const item of from as FromItem[]) {
    if (!item || !item.join) continue; // skip the base table and implicit comma-joins
    const j = new JoinInfo();
    j.setJoinType(item.join);
    j.setTable(item.table ? item.table : item.expr ? '(subquery)' : '');
    j.setAlias(item.as || '');
    if (item.on) {
      j.setOnCondition(exprToText(parser, item.on, dialect));
    }
    if (Array.isArray(item.using)) {
      for (const col of item.using) {
        if (col && typeof col.value === 'string') j.addUsingColumns(col.value);
      }
    }
    out.addJoins(j);
  }

  return out;
}
