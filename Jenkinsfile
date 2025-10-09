pipeline {
    agent any

    stages {
        stage('Clonar repositorio') {
            steps {
                checkout scm 
            }
        }

        stage('Preparar y Construir Imágenes') {
            steps {
                script {
                    // Cargamos el contenido de la credencial en una variable
                    withCredentials([string(credentialsId: 'backend-env-file', variable: 'ENV_FILE_CONTENT')]) {
                        echo 'Creando archivo .env en la carpeta del backend...'
                        // ✅ CAMBIO CLAVE: Creamos el archivo en 'backend/.env', que es donde la app lo busca.
                        writeFile file: 'backend/.env', text: env.ENV_FILE_CONTENT
                    }
                    
                    echo 'Construyendo las imágenes Docker...'
                    // docker-compose build ahora encontrará y copiará el .env a la imagen del backend
                    sh 'docker-compose build'
                }
            }
        }

        stage('Desplegar Aplicación') {
            steps {
                script {
                    echo "Deteniendo y eliminando contenedores antiguos..."
                    sh 'docker-compose down'

                    echo "Levantando los nuevos contenedores..."
                    // Ya no necesitamos --env-file porque el .env está dentro de la imagen
                    sh 'docker-compose up -d'
                }
            }
        }

        stage('Verificar Despliegue') {
            steps {
                sleep(time: 15, unit: 'SECONDS')
                
                echo "Verificando los contenedores en ejecución..."
                sh 'docker ps'
                
                echo "Mostrando los últimos logs del backend para depuración..."
                sh 'docker logs mindtrack-backend || true' 
            }
        }
    }
}

