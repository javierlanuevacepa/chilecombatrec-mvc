# ---------- Etapa única ----------
FROM node:20-slim

WORKDIR /app

# Manifiestos: raíz + ambos workspaces
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/

# Instala todas las dependencias del monorepo
RUN npm ci

# Copia el código del frontend
COPY frontend ./frontend

# Compila Next.js
RUN npm run build --workspace=frontend

EXPOSE 3000

# Crítico para Docker: escuchar en todas las interfaces, no solo localhost
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# Arranca el servidor de producción de Next.js
CMD ["npm", "run", "start", "--workspace=frontend"]