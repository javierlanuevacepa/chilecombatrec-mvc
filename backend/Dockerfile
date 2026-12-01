# ---------- Etapa única ----------
FROM node:20-slim

WORKDIR /app

# Manifiestos: raíz + ambos workspaces
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY frontend/package.json ./frontend/

# Instala TODO (incluye devDependencies, por si acaso)
RUN npm ci

# Copia el código del backend
COPY backend ./backend

EXPOSE 4000

# Ejecuta el script "start" de backend/package.json
CMD ["npm", "run", "start", "--workspace=backend"]