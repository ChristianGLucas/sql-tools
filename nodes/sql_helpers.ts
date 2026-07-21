// Shared helpers for the sql-tools node package. All parsing goes through
// node-sql-parser (Apache-2.0); all pretty-printing goes through
// sql-formatter (MIT). This module owns:
//   - input-surface safety bounds (length + nesting depth) shared by every node
//   - dialect name normalization against node-sql-parser's supported list
//   - a uniform safeParse() that never throws — every caller gets back either
//     a parsed AST or a structured SqlParseError
//   - a WHERE/ON predicate-tree builder used by ExtractWhereConditions and ListJoins
import { Parser } from 'node-sql-parser';
import { SqlParseError } from '../gen/messages_pb';

// --- Input-surface safety bounds ------------------------------------------

// A single SQL input (statement or multi-statement script) larger than this
// is rejected before it reaches the parser. 300 KB comfortably covers real
// hand-written queries and large generated migration scripts.
export const MAX_SQL_LENGTH = 300_000;

// node-sql-parser's grammar is a recursive-descent (PEG.js) parser: deeply
// nested parentheses recurse the JS call stack and can throw a native
// RangeError ("Maximum call stack size exceeded") rather than a clean parse
// error. We pre-scan for nesting depth (skipping over quoted string/
// identifier literals) and reject pathological input up front, before ever
// invoking the parser, rather than relying solely on catching the overflow.
export const MAX_PAREN_DEPTH = 100;

// Base class for every input-surface rejection this module raises itself
// (as opposed to an error thrown by node-sql-parser/sql-formatter). Kept as
// one class so buildParseError() can recognize all of them with one check.
export class SqlInputError extends Error {}
export class EmptySqlError extends SqlInputError {}
export class InputTooLargeError extends SqlInputError {}
export class InputTooDeepError extends SqlInputError {}
export class NoStatementError extends SqlInputError {}

/**
 * Throws EmptySqlError / InputTooLargeError / InputTooDeepError if `sql` is
 * blank or exceeds the bounds above. Every node calls this before doing
 * anything else with its input.
 */
export function checkInputBounds(sql: string): void {
  // Check the cheap length bound before anything that scans the string
  // (including trim()), so an oversized input is rejected in O(1) rather
  // than after an O(n) pass.
  if (sql.length > MAX_SQL_LENGTH) {
    throw new InputTooLargeError(
      `input SQL is ${sql.length} characters, which exceeds the maximum of ${MAX_SQL_LENGTH}`
    );
  }
  if (sql.trim() === '') {
    throw new EmptySqlError('input SQL is empty');
  }
  let depth = 0;
  let maxDepth = 0;
  let quote: string | null = null;
  for (let i = 0; i < sql.length; i++) {
    const c = sql[i];
    if (quote) {
      // Skip escaped quote chars (e.g. '' inside a single-quoted string, or \' ).
      if (c === '\\' && quote !== '`') {
        i++;
        continue;
      }
      if (c === quote) {
        // Doubled-quote escape, e.g. 'it''s'.
        if (sql[i + 1] === quote) {
          i++;
          continue;
        }
        quote = null;
      }
      continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      quote = c;
      continue;
    }
    if (c === '(') {
      depth++;
      if (depth > maxDepth) maxDepth = depth;
      if (depth > MAX_PAREN_DEPTH) {
        throw new InputTooDeepError(
          `input SQL nests more than ${MAX_PAREN_DEPTH} levels of parentheses`
        );
      }
    } else if (c === ')') {
      if (depth > 0) depth--;
    }
  }
}

// --- Dialect handling -------------------------------------------------------

// The exact database identifiers node-sql-parser's Parser accepts (verified
// against node_modules/node-sql-parser/build/*, v5.4.0).
export const SUPPORTED_DIALECTS = [
  'mysql',
  'postgresql',
  'sqlite',
  'mariadb',
  'bigquery',
  'db2',
  'hive',
  'transactsql',
  'flinksql',
  'snowflake',
  'noql',
  'redshift',
  'athena',
  'trino',
];

const DIALECT_ALIASES: Record<string, string> = {
  postgres: 'postgresql',
  pg: 'postgresql',
  mssql: 'transactsql',
  tsql: 'transactsql',
  't-sql': 'transactsql',
  sqlserver: 'transactsql',
  'sql-server': 'transactsql',
};

/** Normalizes a caller-supplied dialect string; empty input defaults to "mysql". */
export function normalizeDialect(dialect: string | undefined | null): string {
  const raw = (dialect || '').trim();
  if (raw === '') return 'mysql';
  const lower = raw.toLowerCase();
  return DIALECT_ALIASES[lower] || lower;
}

// --- Parse error construction -----------------------------------------------

export function buildParseError(err: unknown): SqlParseError {
  const out = new SqlParseError();
  if (err instanceof SqlInputError) {
    out.setMessage(err.message);
    out.setLine(0);
    out.setColumn(0);
    out.setOffset(-1);
    return out;
  }
  if (err instanceof RangeError) {
    // A native JS stack overflow from pathologically deep/complex input that
    // slipped past the pre-scan (e.g. deep nesting via a construct other
    // than parentheses). Report it as a structured error rather than crash.
    out.setMessage('SQL is too deeply nested or complex to parse: ' + err.message);
    out.setLine(0);
    out.setColumn(0);
    out.setOffset(-1);
    return out;
  }
  const e = err as { message?: string; location?: { start?: { line?: number; column?: number; offset?: number } } };
  out.setMessage(e && e.message ? e.message : String(err));
  const loc = e && e.location && e.location.start;
  out.setLine(loc && typeof loc.line === 'number' ? loc.line : 0);
  out.setColumn(loc && typeof loc.column === 'number' ? loc.column : 0);
  out.setOffset(loc && typeof loc.offset === 'number' ? loc.offset : -1);
  return out;
}

// --- Safe parse wrapper ------------------------------------------------------

// Deliberately NOT a discriminated union ({ok:true;ast}|{ok:false;error}):
// this package's tsconfig.json has "strict": false, which leaves
// strictNullChecks off, and TypeScript's control-flow narrowing of a
// boolean-literal-discriminated union is unreliable without it (verified
// directly — see the platform feedback filed for this package: identical
// minimal reproductions pass under --strict and fail without it, on both
// TS 5.4 and 5.9). A flat, always-both-fields shape sidesteps narrowing
// entirely: `ast` is populated (a non-empty array of real statement nodes,
// each with a string `.type`) when ok is true, `error` when it's false.
export interface SafeParseResult {
  ok: boolean;
  ast: any[];
  error: SqlParseError | null;
}

/**
 * Parses `sql` under `dialect` (already normalized), never throwing: bounds
 * violations, syntax errors, degenerate "no real statement" input (blank,
 * or semicolons-only), and stack overflows are all converted into a
 * structured SqlParseError.
 */
export function safeParse(sql: string, dialect: string): SafeParseResult {
  try {
    checkInputBounds(sql);
    const parser = new Parser();
    const rawAst = parser.astify(sql, { database: dialect });
    const ast = normalizeStatements(rawAst);
    return { ok: true, ast, error: null };
  } catch (err) {
    return { ok: false, ast: [], error: buildParseError(err) };
  }
}

export function getParser(): Parser {
  return new Parser();
}

/**
 * Normalizes an astify() result to an array of real statement nodes, and
 * validates each entry actually looks like a parsed statement (has a string
 * `.type`). node-sql-parser has a couple of degenerate-input quirks this
 * guards against: a blank/whitespace script parses to `[]` rather than
 * throwing, and a script consisting only of semicolons (e.g. ";;;") parses
 * to something like `[[]]` — a nested empty array, not a statement. Neither
 * should be silently treated as "zero statements found" or index into
 * garbage; both throw NoStatementError so callers report a structured error
 * instead of guessing.
 */
export function normalizeStatements(ast: unknown): any[] {
  const arr = Array.isArray(ast) ? ast : [ast];
  const statements = arr.filter((s) => s && typeof (s as { type?: unknown }).type === 'string');
  if (statements.length === 0) {
    throw new NoStatementError('input SQL contains no parseable statement');
  }
  return statements;
}

// --- Top-level statement splitting (used by SplitStatements) ---------------

// node-sql-parser's `parseOptions.includeLocations` only populates a
// top-level `.loc` for SELECT statements — verified directly: INSERT,
// UPDATE, DELETE, CREATE, DROP, and ALTER all come back with no `.loc` at
// all, regardless of position in the script (not just "the last
// statement", as it first appeared). Splitting by location would silently
// mis-slice (or outright fail on) any script containing a non-SELECT
// statement, so SplitStatements does not use `.loc` at all: it finds
// top-level (quote- and comment-aware) semicolons itself.
export class StatementSplitMismatchError extends SqlInputError {}

/**
 * Splits `sql` into individual statement substrings by scanning for
 * top-level semicolons — semicolons inside a quoted string/identifier or a
 * comment (--, #, or /* *\/) don't split. Each returned entry is the exact
 * original source text for that statement, trimmed, with no re-rendering.
 * Throws StatementSplitMismatchError if the number of pieces this scan
 * finds doesn't match `expectedCount` (the parser's own authoritative
 * statement count) — a real but rare construct (e.g. a stored-procedure
 * body whose own semicolons this lightweight scanner can't distinguish
 * from statement terminators) rather than silently returning a wrong split.
 */
export function splitTopLevelStatements(sql: string, expectedCount: number): string[] {
  const pieces: string[] = [];
  let start = 0;
  let quote: string | null = null;
  let i = 0;
  while (i < sql.length) {
    const c = sql[i];
    if (quote) {
      if (c === '\\' && quote !== '`') {
        i += 2;
        continue;
      }
      if (c === quote) {
        if (sql[i + 1] === quote) {
          i += 2;
          continue;
        }
        quote = null;
      }
      i++;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      quote = c;
      i++;
      continue;
    }
    if (c === '-' && sql[i + 1] === '-') {
      while (i < sql.length && sql[i] !== '\n') i++;
      continue;
    }
    if (c === '#') {
      while (i < sql.length && sql[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && sql[i + 1] === '*') {
      const end = sql.indexOf('*/', i + 2);
      i = end === -1 ? sql.length : end + 2;
      continue;
    }
    if (c === ';') {
      pieces.push(sql.slice(start, i));
      start = i + 1;
      i++;
      continue;
    }
    i++;
  }
  pieces.push(sql.slice(start));

  const trimmed = pieces.map((p) => p.trim()).filter((p) => p.length > 0);
  if (trimmed.length !== expectedCount) {
    throw new StatementSplitMismatchError(
      `found ${trimmed.length} top-level statement(s) by scanning, but the parser found ${expectedCount} — ` +
        `this script likely contains a construct (e.g. a stored-procedure body) whose internal semicolons ` +
        `cannot be reliably told apart from statement terminators`
    );
  }
  return trimmed;
}

// --- Expression rendering ----------------------------------------------------

/**
 * Renders any node-sql-parser expression AST node to SQL text, always as a
 * plain string. Every direct call site in this package should go through
 * this (not parser.exprToSQL itself): node-sql-parser's exprToSQL returns a
 * raw string[] — not a joined string — when called on an isolated
 * `expr_list` node (the value-list operand of IN, or BETWEEN's two
 * bounds), only joining it into text when serializing the parent
 * binary_expr as a whole. Exposing that array shape as a "string" field
 * would silently produce wrong output (e.g. via an implicit .toString()
 * during protobuf serialization) or throw, so we join it defensively with
 * ", " here. Never throws: an expr shape exprToSQL can't render standalone
 * falls back to a JSON dump of the node.
 */
export function exprToText(parser: Parser, expr: any, dialect: string): string {
  if (expr === undefined || expr === null) return '';
  let rendered: unknown;
  try {
    rendered = parser.exprToSQL(expr, { database: dialect } as any);
  } catch {
    try {
      return JSON.stringify(expr);
    } catch {
      return '';
    }
  }
  if (typeof rendered === 'string') return rendered;
  if (Array.isArray(rendered)) return rendered.join(', ');
  return String(rendered);
}

// --- Predicate-tree building (shared by ExtractWhereConditions & ListJoins) -

const BOOLEAN_COMBINATORS = new Set(['AND', 'OR']);

export interface PredicateNode {
  kind: string;
  operator: string;
  left: string;
  right: string;
  children: PredicateNode[];
  raw: string;
}

/**
 * Converts a node-sql-parser expression AST node into a structured predicate
 * tree. AND/OR nodes recurse into `children`; every other node is treated as
 * a leaf "comparison" whose operands are rendered back to SQL text via the
 * parser's own serializer (exprToSQL) — never a hand-written stringifier —
 * so `left`/`right`/`raw` are always faithful to what the library parsed.
 */
export function buildPredicateTree(parser: Parser, expr: any, dialect: string): PredicateNode {
  const raw = exprToText(parser, expr, dialect);
  if (expr && expr.type === 'binary_expr' && BOOLEAN_COMBINATORS.has(String(expr.operator).toUpperCase())) {
    return {
      kind: String(expr.operator).toLowerCase(),
      operator: String(expr.operator).toUpperCase(),
      left: '',
      right: '',
      children: [
        buildPredicateTree(parser, expr.left, dialect),
        buildPredicateTree(parser, expr.right, dialect),
      ],
      raw,
    };
  }
  if (expr && expr.type === 'unary_expr' && String(expr.operator).toUpperCase() === 'NOT') {
    return {
      kind: 'not',
      operator: 'NOT',
      left: '',
      right: '',
      children: [buildPredicateTree(parser, expr.expr, dialect)],
      raw,
    };
  }
  // Leaf: comparison, IN, BETWEEN, LIKE, IS [NOT] NULL, or anything else the
  // grammar produced. We don't try to fully re-derive every operator's shape
  // ourselves — we only classify AND/OR/NOT specially (needed for tree
  // structure) and otherwise report the operator plus rendered operand text.
  const operator = expr && expr.operator ? String(expr.operator).toUpperCase() : '';
  const left = expr && 'left' in expr ? renderOperand(parser, expr.left, dialect, operator) : '';
  const right = expr && 'right' in expr ? renderOperand(parser, expr.right, dialect, operator) : '';
  return { kind: 'comparison', operator, left, right, children: [], raw };
}

/**
 * Renders one side of a comparison to text. Almost always this is just
 * exprToSQL on that sub-node — EXCEPT node-sql-parser's exprToSQL returns a
 * raw string[] (not a joined string) when called in isolation on an
 * `expr_list` node — the value-list operand of IN (e.g. the ('x','y') in
 * `name IN ('x','y')`) or the two bounds of BETWEEN. It only joins that
 * list into text when serializing the *parent* binary_expr as a whole. We
 * render the parent correctly (see `raw` above) but must reproduce the same
 * join ourselves for the isolated operand, matching the parent operator's
 * own punctuation (comma-separated + parens for IN, "x AND y" for BETWEEN)
 * rather than exposing the library's internal array shape or guessing.
 */
function renderOperand(parser: Parser, expr: any, dialect: string, parentOperator: string): string {
  const rendered = safeExprToSQL(parser, expr, dialect);
  if (Array.isArray(rendered)) {
    if (parentOperator === 'BETWEEN' || parentOperator === 'NOT BETWEEN') {
      return rendered.join(' AND ');
    }
    return '(' + rendered.join(', ') + ')';
  }
  return rendered;
}

function safeExprToSQL(parser: Parser, expr: any, dialect: string): string | string[] {
  if (expr === undefined || expr === null) return '';
  try {
    return parser.exprToSQL(expr, { database: dialect } as any);
  } catch {
    // Fall back to a JSON dump of the node so callers still get *something*
    // deterministic rather than an exception, for the rare expr shape
    // exprToSQL itself doesn't support standalone.
    try {
      return JSON.stringify(expr);
    } catch {
      return '';
    }
  }
}
