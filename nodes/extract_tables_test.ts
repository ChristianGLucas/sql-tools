import { SqlStatementInput } from '../gen/messages_pb';
import { extractTables } from './extract_tables';
import { testContext } from './test_helpers';

// Oracle: what a human reading each query would say the referenced tables
// are — independent of node-sql-parser's internal representation.
describe('ExtractTables', () => {
  it('extracts both sides of a JOIN (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT u.id, o.total FROM users u JOIN orders o ON u.id = o.user_id WHERE u.active = 1');
    input.setDialect('mysql');
    const result = extractTables(testContext, input);
    expect(result.getValid()).toBe(true);
    const tables = result.getTablesList().map((t) => ({ operation: t.getOperation(), database: t.getDatabase(), table: t.getTable() }));
    expect(tables).toEqual([
      { operation: 'select', database: '', table: 'users' },
      { operation: 'select', database: '', table: 'orders' },
    ]);
  });

  it('reports a database qualifier when the SQL gives one (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT * FROM mydb.users');
    input.setDialect('mysql');
    const result = extractTables(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getTablesList()).toHaveLength(1);
    expect(result.getTablesList()[0].getDatabase()).toBe('mydb');
    expect(result.getTablesList()[0].getTable()).toBe('users');
  });

  it('reports the update target table AND a table referenced only in a subquery (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('UPDATE a SET id = 1 WHERE name IN (SELECT name FROM b)');
    input.setDialect('mysql');
    const result = extractTables(testContext, input);
    expect(result.getValid()).toBe(true);
    const tables = result.getTablesList().map((t) => `${t.getOperation()}::${t.getTable()}`);
    expect(tables).toEqual(expect.arrayContaining(['update::a', 'select::b']));
    expect(tables).toHaveLength(2);
  });

  it('reports a structured parse error on malformed SQL rather than guessing', () => {
    const input = new SqlStatementInput();
    input.setSql('SELEC * FROM t');
    const result = extractTables(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage().length).toBeGreaterThan(0);
    expect(result.getTablesList()).toHaveLength(0);
  });

  it('rejects a semicolons-only script as "no statement" rather than silently returning zero tables', () => {
    const input = new SqlStatementInput();
    input.setSql(';;;');
    const result = extractTables(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage()).toMatch(/no parseable statement/i);
  });
});
