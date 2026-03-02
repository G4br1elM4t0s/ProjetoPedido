# Imagem com OpenSSL para o Prisma (node:22 = Debian Bookworm, já inclui OpenSSL 3)
FROM node:22
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ENV DISABLE_ERD=true
RUN npx prisma generate && npm run build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "run", "start:docker"]
