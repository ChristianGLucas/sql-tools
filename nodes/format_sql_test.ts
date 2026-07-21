import { FormatSqlInput } from '../gen/messages_pb';
import { formatSql } from './format_sql';
import { testContext } from './test_helpers';

describe('FormatSql', () => {
  it('pretty-prints a query with requested indent, keyword case, and dialect (golden)', () => {
    const input = new FormatSqlInput();
    input.setSql('select id, name from users where age > 18 and active = true');
    input.setDialect('mysql');
    input.setIndentSize(2);
    input.setKeywordCase('upper');

    const result = formatSql(testContext, input);

    expect(result.getValid()).toBe(true);
    // Exact deterministic output from sql-formatter@15.8.2 — verified
    // independently by running the library directly outside this wrapper.
    expect(result.getFormattedSql()).toBe(
      'SELECT\n  id,\n  name\nFROM\n  users\nWHERE\n  age > 18\n  AND active = TRUE'
    );
  });

  it('defaults keyword case to "preserve" and indent to 2 when unset', () => {
    const input = new FormatSqlInput();
    input.setSql('SELECT a FROM t');
    const result = formatSql(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getFormattedSql()).toBe('SELECT\n  a\nFROM\n  t');
  });

  it('reports a structured parse error on malformed SQL rather than guessing', () => {
    const input = new FormatSqlInput();
    input.setSql('SELEC * FROM t');
    input.setDialect('mysql');
    const result = formatSql(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()).toBeDefined();
    expect(result.getError()!.getMessage().length).toBeGreaterThan(0);
  });

  it('rejects empty input with a structured error instead of formatting nothing', () => {
    const input = new FormatSqlInput();
    input.setSql('   ');
    const result = formatSql(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage()).toMatch(/empty/i);
  });

  it('rejects an unsupported dialect name with a structured error', () => {
    const input = new FormatSqlInput();
    input.setSql('SELECT 1');
    input.setDialect('not-a-real-dialect');
    const result = formatSql(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage()).toMatch(/dialect/i);
  });
});
