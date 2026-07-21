import { SqlStatementInput, ExtractWhereConditionsOutput, Predicate } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { normalizeDialect, safeParse, getParser, buildPredicateTree, PredicateNode } from './sql_helpers';

function toProtoPredicate(node: PredicateNode): Predicate {
  const p = new Predicate();
  p.setKind(node.kind);
  p.setOperator(node.operator);
  p.setLeft(node.left);
  p.setRight(node.right);
  p.setRaw(node.raw);
  for (const child of node.children) {
    p.addChildren(toProtoPredicate(child));
  }
  return p;
}

/**
 * Extracts a statement's WHERE-clause predicates as a structured tree:
 * AND/OR/NOT nodes hold their operands in `children`; every other
 * comparison (=, >, LIKE, IN, BETWEEN, IS [NOT] NULL, ...) is a leaf with
 * its operator plus rendered SQL text for each side. Every node also
 * carries `raw`, the exact SQL text of that subtree, re-derived by
 * node-sql-parser's own serializer — nothing is hand-stringified. When the
 * input has multiple statements, only the first is considered (use
 * SplitStatements first to process each individually). A statement with no
 * WHERE clause returns has_where=false. On a syntax error, returns a
 * structured SqlParseError instead of guessing.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function extractWhereConditions(ax: AxiomContext, input: SqlStatementInput): ExtractWhereConditionsOutput {
  const out = new ExtractWhereConditionsOutput();
  const sql = input.getSql() || '';
  const dialect = normalizeDialect(input.getDialect());

  const result = safeParse(sql, dialect);
  if (!result.ok) {
    out.setValid(false);
    out.setError(result.error);
    return out;
  }

  const stmt = result.ast[0];
  const whereExpr = stmt && (stmt as { where?: unknown }).where;
  out.setValid(true);
  if (!whereExpr) {
    out.setHasWhere(false);
    return out;
  }

  const parser = getParser();
  out.setHasWhere(true);
  out.setWhere(toProtoPredicate(buildPredicateTree(parser, whereExpr, dialect)));
  return out;
}
