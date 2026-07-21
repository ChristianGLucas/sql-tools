import { SqlStatementInput } from '../gen/messages_pb';
import { minifySql } from './minify_sql';
import { testContext } from './test_helpers';

describe('MinifySql', () => {
  it('re-serializes a formatted statement to a compact canonical form (golden)', () => {
    const input = new SqlStatementInput();
    input.setSql('select   id,   name\nfrom users\nwhere age > 18');
    input.setDialect('mysql');
    const result = minifySql(testContext, input);
    expect(result.getValid()).toBe(true);
    // Exact deterministic output from node-sql-parser@5.4.0's own sqlify().
    expect(result.getMinifiedSql()).toBe('SELECT `id`, `name` FROM `users` WHERE `age` > 18');
  });

  it('minifies a multi-statement script, joining statements with "; "', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT a FROM t1;   SELECT   b FROM t2;');
    input.setDialect('mysql');
    const result = minifySql(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getMinifiedSql()).toBe('SELECT `a` FROM `t1` ; SELECT `b` FROM `t2`');
  });

  it('is semantically self-consistent: re-parsing the minified output yields the same statement type and tables', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT   u.id, u.name\nFROM   users u\nJOIN orders o ON o.user_id = u.id\nWHERE u.active = 1');
    input.setDialect('mysql');
    const result = minifySql(testContext, input);
    expect(result.getValid()).toBe(true);

    const { Parser } = require('node-sql-parser');
    const reparsed = new Parser().astify(result.getMinifiedSql(), { database: 'mysql' });
    expect(reparsed.type).toBe('select');
    expect(reparsed.from.map((f: any) => f.table)).toEqual(['users', 'orders']);
  });

  it('reports a structured parse error on malformed SQL rather than guessing', () => {
    const input = new SqlStatementInput();
    input.setSql('SELEC * FROM t');
    const result = minifySql(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage().length).toBeGreaterThan(0);
  });

  it('rejects empty input with a structured error', () => {
    const input = new SqlStatementInput();
    input.setSql('');
    const result = minifySql(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage()).toMatch(/empty/i);
  });
});
