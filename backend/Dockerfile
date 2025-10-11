 # Usamos la imagen oficial de Node.js como base
FROM node:18

# Creamos el directorio de trabajo
WORKDIR /app

# Copiamos los archivos de dependencias
COPY package*.json ./

# Instalamos las dependencias de la aplicación Y la librería de trazas de Datadog
RUN npm install && npm install dd-trace-js

# Copiamos el resto del código de la aplicación
COPY . .

# Variable de entorno para configurar el tracer
ENV DD_SERVICE=mindtrack-backend

# El comando para iniciar la aplicación, pero ahora a través del tracer de Datadog
CMD ["node", "-r", "dd-trace/init", "server.js"]

