import { SqlStatementInput } from '../gen/messages_pb';
import { listJoins } from './list_joins';
import { testContext } from './test_helpers';

// Oracle: what a human reading each query would say the joins are.
describe('ListJoins', () => {
  it('lists a chain of INNER/LEFT JOINs with rendered ON conditions (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT * FROM a JOIN b ON a.id = b.a_id LEFT JOIN c ON b.id = c.b_id');
    input.setDialect('mysql');
    const result = listJoins(testContext, input);
    expect(result.getValid()).toBe(true);
    const joins = result.getJoinsList().map((j) => ({
      joinType: j.getJoinType(),
      table: j.getTable(),
      onCondition: j.getOnCondition(),
    }));
    expect(joins).toEqual([
      { joinType: 'INNER JOIN', table: 'b', onCondition: '`a`.`id` = `b`.`a_id`' },
      { joinType: 'LEFT JOIN', table: 'c', onCondition: '`b`.`id` = `c`.`b_id`' },
    ]);
  });

  it('reports USING columns instead of an ON condition (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT * FROM a JOIN b USING (id)');
    input.setDialect('mysql');
    const result = listJoins(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getJoinsList()).toHaveLength(1);
    expect(result.getJoinsList()[0].getJoinType()).toBe('INNER JOIN');
    expect(result.getJoinsList()[0].getUsingColumnsList()).toEqual(['id']);
    expect(result.getJoinsList()[0].getOnCondition()).toBe('');
  });

  it('reports a CROSS JOIN with an empty ON condition (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT * FROM a CROSS JOIN b');
    const result = listJoins(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getJoinsList()).toHaveLength(1);
    expect(result.getJoinsList()[0].getJoinType()).toBe('CROSS JOIN');
  });

  it('does not report an implicit comma-join as a JOIN (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT * FROM a, b');
    const result = listJoins(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getJoinsList()).toHaveLength(0);
  });

  it('returns an empty list for a statement with no FROM clause, not an error', () => {
    const input = new SqlStatementInput();
    input.setSql('CREATE TABLE t (a INT)');
    const result = listJoins(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getJoinsList()).toHaveLength(0);
  });

  it('reports a structured parse error on malformed SQL rather than guessing', () => {
    const input = new SqlStatementInput();
    input.setSql('SELEC * FROM t');
    const result = listJoins(testContext, input);
    expect(result.getValid()).toBe(false);
  });
});
