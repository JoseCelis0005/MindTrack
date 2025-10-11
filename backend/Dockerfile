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
    ```

#### Paso 2: Actualizar la Configuración de Helm

Ahora, le diremos a Helm que actualice la configuración del Agente de Datadog que ya está corriendo para que active el "receptor" de APM.

1.  Abre tu terminal (PowerShell).
2.  Ejecuta el siguiente comando. Es un comando largo, pero lo único que hace es decirle a Helm: "Usa la misma configuración que antes, pero ahora también activa `datadog.apm.portEnabled=true`".

    ```powershell
    helm upgrade datadog --set datadog.apiKeyExistingSecret="datadog-agent" --set datadog.logs.enabled=true --set datadog.apm.portEnabled=true datadog/datadog
    