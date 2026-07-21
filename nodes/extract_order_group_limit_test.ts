import { SqlStatementInput } from '../gen/messages_pb';
import { extractOrderGroupLimit } from './extract_order_group_limit';
import { testContext } from './test_helpers';

describe('ExtractOrderGroupLimit', () => {
  it('extracts GROUP BY, ORDER BY (with direction), and LIMIT/OFFSET (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT a, COUNT(*) FROM t GROUP BY a ORDER BY a DESC LIMIT 10 OFFSET 5');
    input.setDialect('mysql');
    const result = extractOrderGroupLimit(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getGroupByList()).toEqual(['`a`']);
    expect(result.getOrderByList()).toHaveLength(1);
    expect(result.getOrderByList()[0].getExpression()).toBe('`a`');
    expect(result.getOrderByList()[0].getDirection()).toBe('DESC');
    const limit = result.getLimit()!;
    expect(limit.getHasLimit()).toBe(true);
    expect(limit.getRowCount()).toBe(10);
    expect(limit.getHasOffset()).toBe(true);
    expect(limit.getOffset()).toBe(5);
  });

  it('reports has_offset=false when LIMIT is given without OFFSET (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT a FROM t LIMIT 10');
    const result = extractOrderGroupLimit(testContext, input);
    expect(result.getValid()).toBe(true);
    const limit = result.getLimit()!;
    expect(limit.getHasLimit()).toBe(true);
    expect(limit.getRowCount()).toBe(10);
    expect(limit.getHasOffset()).toBe(false);
  });

  it('defaults ASC when no direction is given (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT a FROM t ORDER BY a');
    const result = extractOrderGroupLimit(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getOrderByList()[0].getDirection()).toBe('ASC');
  });

  it('returns empty/absent results (not an error) for a statement with none of these clauses', () => {
    const input = new SqlStatementInput();
    input.setSql('CREATE TABLE t (a INT)');
    const result = extractOrderGroupLimit(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getGroupByList()).toHaveLength(0);
    expect(result.getOrderByList()).toHaveLength(0);
    expect(result.getLimit()!.getHasLimit()).toBe(false);
  });

  it('reports a structured parse error on malformed SQL rather than guessing', () => {
    const input = new SqlStatementInput();
    input.setSql('SELEC * FROM t');
    const result = extractOrderGroupLimit(testContext, input);
    expect(result.getValid()).toBe(false);
  });
});
