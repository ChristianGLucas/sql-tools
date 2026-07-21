import { SqlStatementInput } from '../gen/messages_pb';
import { extractSelectProjection } from './extract_select_projection';
import { testContext } from './test_helpers';

// Oracle: what a human reading each query would say the projected columns are.
describe('ExtractSelectProjection', () => {
  it('extracts an aliased column, an aggregate, and a qualified star (hand-verified oracle)', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT a.id AS uid, COUNT(*) AS cnt, b.* FROM a JOIN b ON a.id=b.id');
    input.setDialect('mysql');
    const result = extractSelectProjection(testContext, input);
    expect(result.getValid()).toBe(true);
    const cols = result.getColumnsList().map((c) => ({
      expression: c.getExpression(),
      alias: c.getAlias(),
      isStar: c.getIsStar(),
    }));
    expect(cols).toEqual([
      { expression: '`a`.`id`', alias: 'uid', isStar: false },
      { expression: 'COUNT(*)', alias: 'cnt', isStar: false },
      { expression: '`b`.*', alias: '', isStar: true },
    ]);
  });

  it('reports a bare "SELECT *" as a single is_star=true entry', () => {
    const input = new SqlStatementInput();
    input.setSql('SELECT * FROM t');
    const result = extractSelectProjection(testContext, input);
    expect(result.getValid()).toBe(true);
    expect(result.getColumnsList()).toHaveLength(1);
    expect(result.getColumnsList()[0].getExpression()).toBe('*');
    expect(result.getColumnsList()[0].getIsStar()).toBe(true);
  });

  it('reports a structured error (not a guess) when the statement is not a SELECT', () => {
    const input = new SqlStatementInput();
    input.setSql('UPDATE t SET a = 1');
    const result = extractSelectProjection(testContext, input);
    expect(result.getValid()).toBe(false);
    expect(result.getError()!.getMessage()).toMatch(/not a SELECT/i);
  });

  it('reports a structured parse error on malformed SQL rather than guessing', () => {
    const input = new SqlStatementInput();
    input.setSql('SELEC * FROM t');
    const result = extractSelectProjection(testContext, input);
    expect(result.getValid()).toBe(false);
  });
});
