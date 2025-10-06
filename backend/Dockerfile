# Imagen base
FROM node:18

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Copiar solo el contenido del backend
COPY . .

# Instalar dependencias
RUN npm install

# Exponer el puerto en el que corre tu servidor (ajusta si usas otro)
EXPOSE 3000

# Comando para ejecutar la app
CMD ["npm", "start"]
