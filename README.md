# sql-tools

Deterministic SQL text inspection for the [Axiom](https://axiomide.com) marketplace
(handle: `christiangeorgelucas`). Parses, formats, and extracts structure from
SQL statements across many dialects — **it never executes a query or connects
to a database**; every node is a pure, stateless text/structure transform over
the SQL you give it.

Built on two mature, permissively-licensed libraries that own all the hard
algorithmic work:

- **[node-sql-parser](https://github.com/taozhi8833998/node-sql-parser)** (Apache-2.0) —
  parses MySQL, PostgreSQL, SQLite, MariaDB, BigQuery, DB2, Hive, TransactSQL,
  FlinkSQL, Snowflake, Redshift, Athena, Trino, and more into a structured AST,
  and serializes an AST back to SQL text.
- **[sql-formatter](https://github.com/sql-formatter-org/sql-formatter)** (MIT) —
  pretty-prints SQL across a similarly wide dialect set.

## Nodes

| Node | What it does |
|---|---|
| `FormatSql` | Pretty-print a statement (dialect, indent, tab/space, keyword case) |
| `MinifySql` | Re-serialize a statement to a compact canonical form |
| `IdentifyStatementType` | Report a statement's kind (select/insert/update/delete/create/...) |
| `ParseToAst` | Parse into the full AST, as JSON |
| `ExtractTables` | Every table referenced, with database qualifier and clause |
| `ExtractColumns` | Every column referenced, with owning table and clause |
| `ExtractWhereConditions` | WHERE-clause predicates as a structured AND/OR tree |
| `ListJoins` | Every explicit JOIN: type, table, ON/USING condition |
| `ExtractSelectProjection` | SELECT list: each column's expression + alias |
| `DetectDialect` | Which dialect(s) a statement parses under |
| `ValidateSyntax` | Well-formed check, with a structured parse error + location on failure |
| `SplitStatements` | Split a multi-statement script, preserving each statement's exact text |
| `ExtractCtes` | Every CTE (WITH clause): name, columns, body, referenced tables |
| `ExtractOrderGroupLimit` | GROUP BY / ORDER BY / LIMIT-OFFSET structure |

Every node reports a structured parse error (message, line, column, offset)
instead of guessing when input doesn't parse cleanly under the selected
dialect, and bounds input length and parenthesis-nesting depth so pathological
input is rejected rather than hanging or crashing the process.

Built for the Axiom marketplace. License: MIT (see `LICENSE`).
