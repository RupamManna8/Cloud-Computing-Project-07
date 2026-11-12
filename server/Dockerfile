FROM node:22-alpine

WORKDIR /app

# Install curl for container health check
RUN apk add --no-cache curl libc6-compat

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --omit=dev

# Copy application source code
COPY src/ ./src/

# Expose backend REST port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:5000/api/health || exit 1

CMD ["node", "src/server.js"]

