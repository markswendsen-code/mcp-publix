# mcp-publix MCP Connector

Build an MCP (Model Context Protocol) connector for Publix grocery.

## Requirements:
1. TypeScript with @modelcontextprotocol/sdk
2. Tools for: product search, store finder, weekly deals
3. package.json with @striderlabs/mcp-publix namespace
4. README.md with installation and usage
5. Build to dist/index.js with esbuild

## Structure:
- src/index.ts - main MCP server
- package.json - npm package config
- README.md - documentation
- tsconfig.json - TypeScript config

## Example package.json:
{
  "name": "@striderlabs/mcp-publix",
  "version": "1.0.0",
  "description": "MCP connector for Publix grocery",
  "main": "dist/index.js",
  "bin": {"mcp-publix": "dist/index.js"},
  "scripts": {"build": "esbuild src/index.ts --bundle --platform=node --outfile=dist/index.js --format=cjs"},
  "dependencies": {"@modelcontextprotocol/sdk": "^1.0.0"},
  "devDependencies": {"esbuild": "^0.20.0", "typescript": "^5.0.0"}
}

Build it, test it compiles, create the npm tarball.
