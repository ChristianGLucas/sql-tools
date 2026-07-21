import {
  SqlStatementInput,
  ExtractOrderGroupLimitOutput,
  OrderByItem,
  LimitInfo,
} from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { normalizeDialect, safeParse, getParser, exprToText } from './sql_helpers';

interface OrderByEntry {
  expr: any;
  type?: string;
}

interface LimitValue {
  value?: number;
}

interface LimitClause {
  seperator?: string;
  value?: LimitValue[];
}

/**
 * Extracts a statement's GROUP BY expressions, ORDER BY items (each with
 * its sort direction), and LIMIT/OFFSET values, each rendered as SQL text
 * via node-sql-parser's own serializer. A statement with none of these
 * clauses returns empty/absent results, not an error — CREATE/ALTER/DROP
 * and other DDL statements legitimately have none. When the input has
 * multiple statements, only the first is considered (use SplitStatements
 * first to process each individually). On a syntax error, returns a
 * structured SqlParseError instead of guessing.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractOrderGroupLimit(ax: AxiomContext, input: SqlStatementInput): ExtractOrderGroupLimitOutput {
  const out = new ExtractOrderGroupLimitOutput();
  const sql = input.getSql() || '';
  const dialect = normalizeDialect(input.getDialect());

  const result = safeParse(sql, dialect);
  if (!result.ok) {
    out.setValid(false);
    out.setError(result.error);
    return out;
  }

  const stmt = result.ast[0] as {
    groupby?: { columns?: any[] } | null;
    orderby?: OrderByEntry[] | null;
    limit?: LimitClause | null;
  };
  const parser = getParser();

  const groupbyCols = stmt.groupby && Array.isArray(stmt.groupby.columns) ? stmt.groupby.columns : [];
  for (const col of groupbyCols) {
    out.addGroupBy(exprToText(parser, col, dialect));
  }

  if (Array.isArray(stmt.orderby)) {
    for (const item of stmt.orderby) {
      const ob = new OrderByItem();
      ob.setExpression(exprToText(parser, item.expr, dialect));
      ob.setDirection(item.type === 'DESC' ? 'DESC' : 'ASC');
      out.addOrderBy(ob);
    }
  }

  const limitInfo = new LimitInfo();
  if (stmt.limit && Array.isArray(stmt.limit.value) && stmt.limit.value.length > 0) {
    limitInfo.setHasLimit(true);
    limitInfo.setRowCount(Number(stmt.limit.value[0].value || 0));
    if (stmt.limit.seperator === 'offset' && stmt.limit.value.length > 1) {
      limitInfo.setHasOffset(true);
      limitInfo.setOffset(Number(stmt.limit.value[1].value || 0));
    }
  }
  out.setLimit(limitInfo);

  out.setValid(true);
  return out;
}
