FROM node:24-bookworm-slim AS builder

WORKDIR /app

# Build MCP server
COPY mcp-server/package*.json ./mcp-server/

WORKDIR /app/mcp-server

RUN npm ci

COPY mcp-server/ ./

RUN npm run build
RUN npm prune --omit=dev

# Build Express backend
WORKDIR /app/server

COPY server/package*.json ./

RUN npm ci

COPY server/ ./

RUN npm run build
RUN npm prune --omit=dev

# Production image
FROM node:24-bookworm-slim

ENV NODE_ENV=production

WORKDIR /app

COPY --from=builder /app/server/package.json ./server/
COPY --from=builder /app/server/node_modules ./server/node_modules
COPY --from=builder /app/server/dist ./server/dist

COPY --from=builder /app/mcp-server/package.json ./mcp-server/
COPY --from=builder /app/mcp-server/node_modules ./mcp-server/node_modules
COPY --from=builder /app/mcp-server/dist ./mcp-server/dist

COPY documents/ ./documents/

WORKDIR /app/server

EXPOSE 8000

CMD ["node", "dist/index.js"]