import { SqlStatementInput } from '../gen/messages_pb';
import { extractCtes } from './extract_ctes';
import { testContext } from './test_helpers';

describe('ExtractCtes', () => {
  it('extracts a CTE with an explicit column list, body SQL, and referenced tables (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('WITH cte(x, y) AS (SELECT a, b FROM t) SELECT * FROM cte');
    input.setDialect('mysql');
    const result = extractCtes(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getCtesList()).toHaveLength(1);
    const cte = result.getCtesList()[0];
    expect(cte.getName()).toBe('cte');
    expect(cte.getColumnsList()).toEqual(['x', 'y']);
    expect(cte.getBodySql()).toBe('SELECT `a`, `b` FROM `t`');
    expect(cte.getReferencedTablesList()).toEqual(['t']);
  });

  it('extracts multiple CTEs in declaration order (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('WITH a AS (SELECT 1 AS x), b AS (SELECT 2 AS y) SELECT * FROM a, b');
    input.setDialect('mysql');
    const result = extractCtes(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getCtesList().map((c) => c.getName())).toEqual(['a', 'b']);
    expect(result.getCtesList()[0].getColumnsList()).toEqual([]);
  });

  it('returns an empty list (not an error) for a statement with no WITH clause', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT 1');
    const result = extractCtes(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getCtesList()).toHaveLength(0);
  });

  it('reports a structured parse error on malformed SQL rather than guessing', () => {
    const input = new SqlStatementInput();
    input.setSql('SELEC * FROM t');
    const result = extractCtes(testContext, input);
    expect(result.getValid()).toBe(false);
  });
});
