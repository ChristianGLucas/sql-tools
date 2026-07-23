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

## Use it from your agent or app

Every node in this package is a **live, auto-scaling API endpoint** on the
[Axiom](https://axiomide.com) marketplace — call it from an AI agent or your own
code, with nothing to self-host.

**📦 See it on the marketplace:**
https://dev.axiomide.com/marketplace/christiangeorgelucas/sql-tools@0.1.0

**Hook it up to an AI agent (MCP).** Add Axiom's hosted MCP server to any MCP
client and every node becomes a typed tool your agent can call — search the
catalog, inspect a schema, and invoke it directly.

```bash
# Claude Code
claude mcp add --transport http axiom https://api.axiomide.com/mcp \
  --header "Authorization: Bearer $AXIOM_API_KEY"
```

Claude Desktop, Cursor, or any config-based client:

```json
{
  "mcpServers": {
    "axiom": {
      "type": "http",
      "url": "https://api.axiomide.com/mcp",
      "headers": { "Authorization": "Bearer YOUR_AXIOM_API_KEY" }
    }
  }
}
```

**Call it from the CLI.**

```bash
axiom invoke christiangeorgelucas/sql-tools/FormatSql --input '{ ... }'
```

**Call it over HTTP.**

```bash
curl -X POST https://api.axiomide.com/invocations/v1/nodes/christiangeorgelucas/sql-tools/0.1.0/FormatSql \
  -H "Authorization: Bearer $AXIOM_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{ ... }'
```

> Input/output schema for each node is on the marketplace page above, or via
> `axiom inspect node christiangeorgelucas/sql-tools/FormatSql`.

### Get started free

Install the CLI:

```bash
# macOS / Linux — Homebrew
brew install axiomide/tap/axiom

# macOS / Linux — install script
curl -fsSL https://raw.githubusercontent.com/AxiomIDE/axiom-releases/main/install.sh | sh
```

**Windows:** download the `windows/amd64` `.zip` from the
[releases page](https://github.com/AxiomIDE/axiom-releases/releases), unzip it,
and put `axiom.exe` on your `PATH`.

Then `axiom version` to verify, `axiom login` (GitHub or Google) to authenticate,
and create an API key under **Console → API Keys**. Docs and sign-up at
**[axiomide.com](https://axiomide.com)**.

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
