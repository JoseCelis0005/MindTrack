pipeline {
    agent any

    stages {
        stage('Clonar repositorio') {
            steps {
                checkout scm 
            }
        }

        stage('Construir imágenes Docker') {
            steps {
                // No necesitamos el archivo .env para la construcción
                echo 'Construyendo las imágenes Docker...'
                sh 'docker-compose build'
            }
        }

        stage('Desplegar Aplicación') {
            steps {
                script {
                    echo "Deteniendo y eliminando contenedores antiguos..."
                    sh 'docker-compose down'

                    echo "Levantando los nuevos contenedores con variables de entorno inyectadas..."
                    // Cargamos el contenido de la credencial en una variable
                    withCredentials([string(credentialsId: 'backend-env-file', variable: 'ENV_FILE_CONTENT')]) {
                        // Usamos 'writeFile' para crear un archivo .env temporal y fiable
                        writeFile file: '.env.jenkins', text: env.ENV_FILE_CONTENT
                        
                        // Le decimos a Docker Compose explícitamente que use este archivo
                        sh 'docker-compose --env-file .env.jenkins up -d'
                    }
                }
            }
        }

        stage('Verificar Despliegue') {
            steps {
                // Aumentamos la pausa para dar más tiempo al backend para iniciar o fallar
                sleep(time: 15, unit: 'SECONDS')
                
                echo "Verificando los contenedores en ejecución..."
                sh 'docker ps'
                
                echo "Mostrando los últimos logs del backend para depuración..."
                // El '|| true' asegura que el pipeline no falle si el contenedor ya se ha detenido
                sh 'docker logs mindtrack-backend || true' 
            }
        }
    }
}


