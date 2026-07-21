import { SqlStatementInput } from '../gen/messages_pb';
import { validateSyntax } from './validate_syntax';
import { testContext } from './test_helpers';

describe('ValidateSyntax', () => {
  it('reports valid=true for well-formed SQL', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT a, b FROM t WHERE a > 1 ORDER BY b LIMIT 10');
    input.setDialect('mysql');
    const result = validateSyntax(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.hasError()).toBe(false);
  });

  it('reports valid=false with a line/column location for malformed SQL', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT a FROM t WHERE');
    input.setDialect('mysql');
    const result = validateSyntax(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage().length).toBeGreaterThan(0);
    expect(result.getError()!.getLine()).toBeGreaterThanOrEqual(1);
  });

  it('is dialect-sensitive: a TransactSQL TOP clause is invalid under mysql but valid under transactsql', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT TOP 10 * FROM t');

    input.setDialect('mysql');
    expect(validateSyntax(testContext, input).getValid()).toBe(false);

    input.setDialect('transactsql');
    expect(validateSyntax(testContext, input).getValid()).toBe(true);
  });

  it('rejects empty input with a structured error', () => {
    const input = new SqlStatementInput();
    input.setSql('');
    const result = validateSyntax(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage()).toMatch(/empty/i);
  });
});
