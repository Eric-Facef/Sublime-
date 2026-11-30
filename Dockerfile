# Imagem única: compila o front e roda a API (que também serve o front).
FROM node:22-slim
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app

COPY package.json package-lock.json* ./
COPY client/package.json client/
COPY server/package.json server/
COPY server/prisma server/prisma
RUN npm install

COPY . .
RUN npm run build -w client

ENV NODE_ENV=production
EXPOSE 3333
# aplica as migrations pendentes e sobe a API
CMD ["sh", "-c", "npx prisma migrate deploy --schema server/prisma/schema.prisma && npm run start -w server"]
