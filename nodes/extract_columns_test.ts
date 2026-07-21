import { SqlStatementInput } from '../gen/messages_pb';
import { extractColumns } from './extract_columns';
import { testContext } from './test_helpers';

// Oracle: what a human reading each query would say the referenced columns
// are, and which table each belongs to.
describe('ExtractColumns', () => {
  it('extracts projection, join, and WHERE columns with owning tables (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT u.id, o.total FROM users u JOIN orders o ON u.id = o.user_id WHERE u.active = 1');
    input.setDialect('mysql');
    const result = extractColumns(testContext, input);
    expect(result.getValid()).toBe(true);
    const cols = result.getColumnsList().map((c) => `${c.getOperation()}::${c.getTable()}::${c.getColumn()}`);
    expect(cols).toEqual([
      'select::users::id',
      'select::orders::total',
      'select::orders::user_id',
      'select::users::active',
    ]);
  });

  it('reports a star projection as column "*" (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT * FROM t');
    input.setDialect('mysql');
    const result = extractColumns(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getColumnsList()).toHaveLength(1);
    expect(result.getColumnsList()[0].getColumn()).toBe('*');
  });

  it('extracts INSERT target columns with the target table (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('INSERT INTO t (a, b) VALUES (1, 2)');
    input.setDialect('mysql');
    const result = extractColumns(testContext, input);
    expect(result.getValid()).toBe(true);
    const cols = result.getColumnsList().map((c) => `${c.getOperation()}::${c.getTable()}::${c.getColumn()}`);
    expect(cols).toEqual(['insert::t::a', 'insert::t::b']);
  });

  it('reports a structured parse error on malformed SQL rather than guessing', () => {
    const input = new SqlStatementInput();
    input.setSql('SELEC * FROM t');
    const result = extractColumns(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getColumnsList()).toHaveLength(0);
  });
});
