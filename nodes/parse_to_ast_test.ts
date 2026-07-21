import { SqlStatementInput } from '../gen/messages_pb';
import { parseToAst } from './parse_to_ast';
import { testContext } from './test_helpers';

describe('ParseToAst', () => {
  it('parses a single statement into a one-element JSON array (golden)', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT id FROM users WHERE id = 1');
    input.setDialect('mysql');
    const result = parseToAst(testContext, input);
    expect(result.getValid()).toBe(true);

    const parsed = JSON.parse(result.getAstJson());
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].type).toBe('select');
    expect(parsed[0].from).toEqual([{ db: null, table: 'users', as: null }]);
    expect(parsed[0].where).toEqual({
      type: 'binary_expr',
      operator: '=',
      left: { type: 'column_ref', table: null, column: 'id', collate: null },
      right: { type: 'number', value: 1 },
    });
  });

  it('parses a multi-statement script into a matching multi-element JSON array', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT a FROM t1; SELECT b FROM t2;');
    const result = parseToAst(testContext, input);
    expect(result.getValid()).toBe(true);
    const parsed = JSON.parse(result.getAstJson());
    expect(parsed).toHaveLength(2);
    expect(parsed[0].type).toBe('select');
    expect(parsed[1].type).toBe('select');
  });

  it('reports a structured parse error, with location, on malformed SQL', () => {
    const input = new SqlStatementInput();
    input.setSql('SELEC * FROM t');
    const result = parseToAst(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getLine()).toBe(1);
    expect(result.getError()!.getColumn()).toBeGreaterThan(0);
  });

  it('rejects deeply nested input with a structured error instead of crashing', () => {
    const depth = 5000;
    const input = new SqlStatementInput();
    input.setSql('SELECT * FROM t WHERE ' + '('.repeat(depth) + 'a = 1' + ')'.repeat(depth));
    const result = parseToAst(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage()).toMatch(/nest/i);
  });

  it('still parses a legitimately-nested query well under the depth bound', () => {
    // 20 levels of nesting is realistic for a hand-written analytical query
    // and comfortably under MAX_PAREN_DEPTH (100) — this guards against the
    // bound being so tight it rejects real input.
    const depth = 20;
    const input = new SqlStatementInput();
    input.setSql('SELECT * FROM t WHERE ' + '('.repeat(depth) + 'a = 1' + ')'.repeat(depth));
    const result = parseToAst(testContext, input);
    expect(result.getValid()).toBe(true);
  });

  it('rejects input over the maximum length with a structured error instead of hanging', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT ' + '1,'.repeat(200_000) + '1');
    const result = parseToAst(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage()).toMatch(/exceeds the maximum/i);
  });
});
