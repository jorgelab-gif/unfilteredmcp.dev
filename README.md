# UnfilteredMCP (`unfilteredmcp.dev`)

An open, commercially uncensored **Model Context Protocol (MCP) Server Directory** and **keyless remote Meta-MCP**.

UnfilteredMCP indexes both the broad general MCP ecosystem and legal verticals commonly restricted or excluded from mainstream directories — including **NSFW / Adult (18+)**, **iGaming & Betting**, **Unfiltered AI**, **Crypto / DeFi**, and **CBD / Cannabis** — with explicit category tags and opt-in/opt-out filtering.

> **Moderation policy:** Zero commercial censorship for lawful verticals. Strict removal only for illegal content or malware.

## Endpoints (rolling out on `unfilteredmcp.dev`)

- **Remote Meta-MCP (Streamable HTTP, no API key):** `https://unfilteredmcp.dev/mcp`
  - Tools: `search_mcps`, `get_mcp`, `list_categories`
- **Registry REST API (Official MCP Registry v0.1 compatible):** `https://unfilteredmcp.dev/v0.1/servers`
- **Agentic Discovery:**
  - `https://unfilteredmcp.dev/llms.txt`
  - `https://unfilteredmcp.dev/.well-known/ard.json`
  - `https://unfilteredmcp.dev/.well-known/ai-catalog.json`

## Connect from any MCP client

```json
{
  "mcpServers": {
    "unfilteredmcp": {
      "url": "https://unfilteredmcp.dev/mcp"
    }
  }
}
```

## Categories

- **General catalog:** Developer tools, productivity, data, web, automation, commerce, and more (synced from open registries).
- **NSFW & Restricted Legal Verticals (explicitly tagged):**
  - `adult` (18+ services, adult e-commerce, interactive hardware)
  - `igaming` (sportsbooks, odds APIs, casinos, prediction markets)
  - `unfiltered-ai` (abliterated/uncensored LLMs, unrestricted media APIs)
  - `crypto` (DeFi, wallets, on-chain analytics, trading)
  - `cannabis` (legal CBD & dispensary data)

## Submit an MCP Server

Open a GitHub Issue in this repository with:
- Server name and short description
- Remote MCP endpoint URL (Streamable HTTP / SSE) or package/repository URL
- Category & whether it should carry the `nsfw` tag
- Auth requirement (`none`, `api_key`, or `oauth`)

---

*Website:* [unfilteredmcp.dev](https://unfilteredmcp.dev) · *License:* MIT
