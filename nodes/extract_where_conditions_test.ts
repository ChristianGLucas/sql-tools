import { SqlStatementInput, Predicate } from '../gen/messages_pb';
import { extractWhereConditions } from './extract_where_conditions';
import { testContext } from './test_helpers';

function dump(p: Predicate): any {
  return {
    kind: p.getKind(),
    operator: p.getOperator(),
    left: p.getLeft(),
    right: p.getRight(),
    raw: p.getRaw(),
    children: p.getChildrenList().map(dump),
  };
}

describe('ExtractWhereConditions', () => {
  it('builds a nested AND/OR predicate tree matching what a human reads out of the query (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT * FROM t WHERE a = 1 AND (b > 2 OR c IS NULL)');
    input.setDialect('mysql');
    const result = extractWhereConditions(testContext, input);

    expect(result.getValid()).toBe(true);
    expect(result.getHasWhere()).toBe(true);
    expect(dump(result.getWhere()!)).toEqual({
      kind: 'and',
      operator: 'AND',
      left: '',
      right: '',
      raw: '`a` = 1 AND (`b` > 2 OR `c` IS NULL)',
      children: [
        { kind: 'comparison', operator: '=', left: '`a`', right: '1', raw: '`a` = 1', children: [] },
        {
          kind: 'or',
          operator: 'OR',
          left: '',
          right: '',
          raw: '(`b` > 2 OR `c` IS NULL)',
          children: [
            { kind: 'comparison', operator: '>', left: '`b`', right: '2', raw: '`b` > 2', children: [] },
            { kind: 'comparison', operator: 'IS', left: '`c`', right: 'NULL', raw: '`c` IS NULL', children: [] },
          ],
        },
      ],
    });
  });

  it('reports has_where=false for a statement with no WHERE clause', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT * FROM t');
    const result = extractWhereConditions(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getHasWhere()).toBe(false);
  });

  it('classifies IN and BETWEEN as leaf comparisons with rendered operand text (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql("SELECT * FROM t WHERE name IN ('x', 'y') AND d BETWEEN 1 AND 10");
    input.setDialect('mysql');
    const result = extractWhereConditions(testContext, input);
    expect(result.getValid()).toBe(true);
    const tree = dump(result.getWhere()!);
    expect(tree.kind).toBe('and');
    expect(tree.children[0]).toEqual({
      kind: 'comparison',
      operator: 'IN',
      left: '`name`',
      right: "('x', 'y')",
      raw: "`name` IN ('x', 'y')",
      children: [],
    });
    expect(tree.children[1]).toEqual({
      kind: 'comparison',
      operator: 'BETWEEN',
      left: '`d`',
      right: '1 AND 10',
      raw: '`d` BETWEEN 1 AND 10',
      children: [],
    });
  });

  it('reports a structured parse error on malformed SQL rather than guessing', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT * FROM t WHERE');
    const result = extractWhereConditions(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage().length).toBeGreaterThan(0);
  });
});
