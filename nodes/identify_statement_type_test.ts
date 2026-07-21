import { SqlStatementInput } from '../gen/messages_pb';
import { identifyStatementType } from './identify_statement_type';
import { testContext } from './test_helpers';

describe('IdentifyStatementType', () => {
  const cases: Array<[string, string]> = [
    ['SELECT * FROM t', 'select'],
    ['INSERT INTO t (a) VALUES (1)', 'insert'],
    ['UPDATE t SET a = 1', 'update'],
    ['DELETE FROM t', 'delete'],
    ['CREATE TABLE t (a INT)', 'create'],
    ['ALTER TABLE t ADD COLUMN b INT', 'alter'],
    ['DROP TABLE t', 'drop'],
  ];

  it.each(cases)('identifies "%s" as %s', (sql, expectedType) => {
    const input = new SqlStatementInput();
    input.setSql(sql);
    input.setDialect('mysql');
    const result = identifyStatementType(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getStatementType()).toBe(expectedType);
  });

  it('reports only the first statement type for a multi-statement script', () => {
    const input = new SqlStatementInput();
    input.setSql('INSERT INTO t (a) VALUES (1); SELECT * FROM t;');
    const result = identifyStatementType(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getStatementType()).toBe('insert');
  });

  it('reports a structured parse error on malformed SQL rather than guessing', () => {
    const input = new SqlStatementInput();
    input.setSql('SELEC * FROM t');
    const result = identifyStatementType(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage().length).toBeGreaterThan(0);
  });

  it('rejects empty input with a structured error', () => {
    const input = new SqlStatementInput();
    input.setSql('');
    const result = identifyStatementType(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage()).toMatch(/empty/i);
  });
});
