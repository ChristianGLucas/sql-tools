import { SqlStatementInput, ExtractSelectProjectionOutput, ProjectionColumn, SqlParseError } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { normalizeDialect, safeParse, getParser, exprToText } from './sql_helpers';

interface ColumnItem {
  expr: any;
  as?: string | null;
}

function isStarExpr(expr: any): boolean {
  if (!expr) return false;
  if (expr.type === 'star') return true;
  if (expr.type === 'column_ref' && expr.column === '*') return true;
  return false;
}

/**
 * Extracts the columns of a SELECT statement's projection list (the
 * expressions between SELECT and FROM), with each column's rendered SQL
 * expression and its output alias (empty when the SQL didn't give one).
 * `SELECT *` and `SELECT t.*` are each reported as a single is_star=true
 * entry. When the input has multiple statements, only the first is
 * considered (use SplitStatements first to process each individually).
 * Returns a structured error — not a guess — when the statement isn't a
 * SELECT, or on a syntax error.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractSelectProjection(ax: AxiomContext, input: SqlStatementInput): ExtractSelectProjectionOutput {
  const out = new ExtractSelectProjectionOutput();
  const sql = input.getSql() || '';
  const dialect = normalizeDialect(input.getDialect());

  const result = safeParse(sql, dialect);
  if (!result.ok) {
    out.setValid(false);
    out.setError(result.error);
    return out;
  }

  const stmt = result.ast[0];
  if (!stmt || stmt.type !== 'select') {
    const err = new SqlParseError();
    err.setMessage(`statement is not a SELECT (got type "${stmt ? stmt.type : 'unknown'}")`);
    err.setLine(0);
    err.setColumn(0);
    err.setOffset(-1);
    out.setValid(false);
    out.setError(err);
    return out;
  }

  const parser = getParser();
  const columns = (stmt as { columns?: unknown }).columns;

  // A bare, unaliased "SELECT * FROM t" parses `columns` to the literal
  // string "*" rather than a column-item array — handle that shape too.
  if (columns === '*') {
    const col = new ProjectionColumn();
    col.setExpression('*');
    col.setAlias('');
    col.setIsStar(true);
    out.addColumns(col);
    out.setValid(true);
    return out;
  }

  if (Array.isArray(columns)) {
    for (const item of columns as ColumnItem[]) {
      const col = new ProjectionColumn();
      col.setExpression(exprToText(parser, item.expr, dialect));
      col.setAlias(item.as || '');
      col.setIsStar(isStarExpr(item.expr));
      out.addColumns(col);
    }
  }

  out.setValid(true);
  return out;
}
