import { FormatSqlInput, FormatSqlOutput, SqlParseError } from '../gen/messages_pb';
import { AxiomContext } from '../gen/axiomContext';
import { format as sqlFormat } from 'sql-formatter';
import { normalizeDialect, buildParseError, safeParse } from './sql_helpers';

// sql-formatter (MIT) uses its own dialect vocabulary, which mostly but not
// fully overlaps this package's canonical dialect list (drawn from
// node-sql-parser). Dialects sql-formatter has no dedicated formatter for
// fall back to its generic "sql" formatter, or — for Athena, which shares
// Presto/Trino's grammar — to its "trino" formatter, so output is still a
// close, readable approximation rather than a rejection.
const DIALECT_TO_SQL_FORMATTER_LANGUAGE: Record<string, string> = {
  mysql: 'mysql',
  postgresql: 'postgresql',
  sqlite: 'sqlite',
  mariadb: 'mariadb',
  bigquery: 'bigquery',
  db2: 'db2',
  hive: 'hive',
  transactsql: 'transactsql',
  snowflake: 'snowflake',
  redshift: 'redshift',
  trino: 'trino',
  athena: 'trino',
  flinksql: 'sql',
  noql: 'sql',
};

/**
 * Pretty-prints a SQL statement under a chosen dialect. Indentation width,
 * tabs-vs-spaces, keyword casing, and blank-line spacing between statements
 * are all configurable via the input fields; unset fields fall back to
 * sensible defaults (2-space indent, spaces, keywords left as written, one
 * blank line between statements). Syntax is validated with node-sql-parser
 * BEFORE formatting — sql-formatter alone is a lenient tokenizer, not a
 * validating parser (it will happily "format" e.g. "SELEC * FROM t"), so
 * relying on it alone would silently accept malformed SQL. On a syntax
 * error under the requested dialect, returns a structured SqlParseError
 * instead of guessing.
 *
 * @param ax - Platform context: ax.log for logging, ax.secrets for secrets.
 */
export function formatSql(ax: AxiomContext, input: FormatSqlInput): FormatSqlOutput {
  const out = new FormatSqlOutput();
  const sql = input.getSql() || '';
  const dialect = normalizeDialect(input.getDialect());

  const validated = safeParse(sql, dialect);
  if (!validated.ok) {
    out.setValid(false);
    out.setError(validated.error);
    return out;
  }

  const language = DIALECT_TO_SQL_FORMATTER_LANGUAGE[dialect];
  if (!language) {
    out.setValid(false);
    const err = new SqlParseError();
    err.setMessage(`unsupported dialect "${input.getDialect()}"`);
    err.setLine(0);
    err.setColumn(0);
    err.setOffset(-1);
    out.setError(err);
    return out;
  }

  const keywordCaseRaw = (input.getKeywordCase() || '').trim().toLowerCase();
  const keywordCase = keywordCaseRaw === 'upper' || keywordCaseRaw === 'lower' ? keywordCaseRaw : 'preserve';
  const indentSize = input.getIndentSize() > 0 ? input.getIndentSize() : 2;
  const linesBetweenQueries = input.getLinesBetweenQueries() > 0 ? input.getLinesBetweenQueries() : 1;

  try {
    const formatted = sqlFormat(sql, {
      language: language as any,
      tabWidth: indentSize,
      useTabs: !!input.getUseTabs(),
      keywordCase: keywordCase as any,
      linesBetweenQueries,
    });
    out.setValid(true);
    out.setFormattedSql(formatted);
    return out;
  } catch (err) {
    ax.log.warn('formatSql: sql-formatter rejected input', { dialect, message: (err as Error).message });
    out.setValid(false);
    out.setError(buildParseError(err));
    return out;
  }
}
