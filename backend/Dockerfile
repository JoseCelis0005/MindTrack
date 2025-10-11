# Usamos la imagen oficial de Node.js como base
FROM node:18

# Creamos el directorio de trabajo
WORKDIR /app

# Copiamos los archivos de dependencias
COPY package*.json ./

# Instalamos las dependencias de la aplicación Y la librería de trazas de Datadog
# ✅ CAMBIO: Usamos el nombre del paquete correcto 'dd-trace'
RUN npm install && npm install dd-trace

# Copiamos el resto del código de la aplicación
COPY . .

# Variable de entorno para configurar el tracer
ENV DD_SERVICE=mindtrack-backend

# El comando para iniciar la aplicación, pero ahora a través del tracer de Datadog
# (El path 'dd-trace/init' sigue siendo el correcto para el nuevo paquete)
CMD ["node", "-r", "dd-trace/init", "server.js"]

