import { SqlStatementInput } from '../gen/messages_pb';
import { splitStatements } from './split_statements';
import { testContext } from './test_helpers';

describe('SplitStatements', () => {
  it('splits three statements, preserving each one\'s exact original text', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT a FROM t1; SELECT b FROM t2; SELECT c FROM t3');
    input.setDialect('mysql');
    const result = splitStatements(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getCount()).toBe(3);
    expect(result.getStatementsList()).toEqual(['SELECT a FROM t1', 'SELECT b FROM t2', 'SELECT c FROM t3']);
  });

  it('does not split on a semicolon inside a string literal (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql("SELECT a FROM t1; SELECT 'x;y' FROM t2; DELETE FROM t3 WHERE a=1");
    input.setDialect('mysql');
    const result = splitStatements(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getCount()).toBe(3);
    expect(result.getStatementsList()).toEqual([
      'SELECT a FROM t1',
      "SELECT 'x;y' FROM t2",
      'DELETE FROM t3 WHERE a=1',
    ]);
  });

  it('splits a mix of statement types correctly, a case where node-sql-parser\'s own location info is unavailable', () => {
    // node-sql-parser's includeLocations only populates .loc for SELECT
    // statements (verified directly) — this exercises that INSERT/UPDATE/
    // DELETE are still split correctly since SplitStatements does not rely
    // on .loc at all.
    const input = new SqlStatementInput();
    input.setSql('INSERT INTO t (a) VALUES (1); UPDATE t SET a = 2; DELETE FROM t WHERE a = 2');
    const result = splitStatements(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getStatementsList()).toEqual([
      'INSERT INTO t (a) VALUES (1)',
      'UPDATE t SET a = 2',
      'DELETE FROM t WHERE a = 2',
    ]);
  });

  it('returns a single-element result for a single statement, trailing semicolon excluded', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT a FROM t;');
    const result = splitStatements(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getStatementsList()).toEqual(['SELECT a FROM t']);
  });

  it('reports a structured parse error on malformed SQL rather than guessing a split', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT a FROM t1; SELEC * FROM t2');
    const result = splitStatements(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage().length).toBeGreaterThan(0);
  });

  it('rejects empty input with a structured error', () => {
    const input = new SqlStatementInput();
    input.setSql('');
    const result = splitStatements(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage()).toMatch(/empty/i);
  });
});
