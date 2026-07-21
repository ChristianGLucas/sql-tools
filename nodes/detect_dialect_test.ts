import { DetectDialectInput } from '../gen/messages_pb';
import { detectDialect } from './detect_dialect';
import { testContext } from './test_helpers';
import { SUPPORTED_DIALECTS } from './sql_helpers';

describe('DetectDialect', () => {
  it('matches only transactsql for a TOP-clause query, among a candidate set (hand-verified oracle)', () => {
    const input = new DetectDialectInput();
    input.setSql('SELECT TOP 10 * FROM t');
    input.setCandidateDialectsList(['mysql', 'postgresql', 'transactsql', 'sqlite']);
    const result = detectDialect(testContext, input);

    expect(result.getMatchingDialectsList()).toEqual(['transactsql']);
    expect(result.getAttemptsList()).toHaveLength(4);
    const byDialect = Object.fromEntries(result.getAttemptsList().map((a) => [a.getDialect(), a.getValid()]));
    expect(byDialect).toEqual({ mysql: false, postgresql: false, transactsql: true, sqlite: false });
    // A failed attempt carries a non-empty error message.
    const mysqlAttempt = result.getAttemptsList().find((a) => a.getDialect() === 'mysql')!;
    expect(mysqlAttempt.getErrorMessage().length).toBeGreaterThan(0);
  });

  it('matches every supported dialect for plain ANSI-shaped SQL when no candidates are given', () => {
    const input = new DetectDialectInput();
    input.setSql('SELECT a FROM t WHERE b = 1');
    const result = detectDialect(testContext, input);
    expect(result.getAttemptsList()).toHaveLength(SUPPORTED_DIALECTS.length);
    expect(result.getMatchingDialectsList().sort()).toEqual([...SUPPORTED_DIALECTS].sort());
  });

  it('de-duplicates candidate dialects that normalize to the same canonical name', () => {
    const input = new DetectDialectInput();
    input.setSql('SELECT 1');
    input.setCandidateDialectsList(['postgres', 'postgresql', 'pg']);
    const result = detectDialect(testContext, input);
    expect(result.getAttemptsList()).toHaveLength(1);
    expect(result.getAttemptsList()[0].getDialect()).toBe('postgresql');
  });

  it('reports every attempt as failed for empty input, without throwing', () => {
    const input = new DetectDialectInput();
    input.setSql('');
    input.setCandidateDialectsList(['mysql', 'postgresql']);
    const result = detectDialect(testContext, input);
    expect(result.getMatchingDialectsList()).toHaveLength(0);
    expect(result.getAttemptsList().every((a) => !a.getValid())).toBe(true);
  });
});
