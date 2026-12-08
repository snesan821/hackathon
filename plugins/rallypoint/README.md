# RallyPoint plugin

Local government for your agent. Find, explain and watch what Tempe, Phoenix and Maricopa County are deciding, with every way to take part.

- `server/rallypoint-mcp.mjs`: the MCP server, one file, no dependencies, Node 20 or newer. Built from `mcp/src` in the repository root.
- `skills/rallypoint`: when and how the agent should use it.
- `commands/brief.md`: `/rallypoint:brief Tempe`.
- `hooks/hooks.json`: at session start, a one-line note if a watched item changed.

See the repository README for install lines.
