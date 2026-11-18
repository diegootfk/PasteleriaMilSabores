# ========================================================
# Etapa 1: Compilación de la aplicación React + Vite
# ========================================================
FROM node:20-alpine AS build

WORKDIR /app

# Copiar manifiestos de dependencias
COPY package*.json ./

# Instalar dependencias del frontend
RUN npm ci

# Copiar el código fuente completo del frontend
COPY . .

# Argumento para la URL de la API (por defecto '/api' para proxy inverso de Nginx)
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL

# Construir bundle estático optimizado para producción en /app/dist
RUN npm run build

# ========================================================
# Etapa 2: Servidor de producción con Nginx Alpine
# ========================================================
FROM nginx:alpine

# Limpiar archivos por defecto de Nginx
RUN rm -rf /usr/share/nginx/html/*

# Copiar bundle compilado desde la etapa de construcción
COPY --from=build /app/dist /usr/share/nginx/html

# Copiar configuración personalizada de Nginx con soporte SPA y proxy /api/
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exponer el puerto HTTP estándar
EXPOSE 80

# Iniciar Nginx en primer plano
CMD ["nginx", "-g", "daemon off;"]
