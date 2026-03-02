# Imagem com OpenSSL para o Prisma (node:22 = Debian Bookworm, já inclui OpenSSL 3)
FROM node:22
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ENV DISABLE_ERD=true
# Só para o prisma generate no build (não conecta). Na execução o compose injeta a URL do serviço "db".
ENV DATABASE_URL="postgresql://postgres:postgres@db:5432/vendas"
RUN npx prisma generate && npm run build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "run", "start:docker"]
