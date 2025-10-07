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
                script {
                    // Paso 1: Crear el archivo .env a partir de la credencial de Jenkins
                    withCredentials([string(credentialsId: 'backend-env-file', variable: 'ENV_FILE_CONTENT')]) {
                        echo 'Creando archivo .env para el backend...'
                        // Escribe el contenido de la credencial en el archivo backend/.env
                        sh 'echo "$ENV_FILE_CONTENT" > backend/.env'
                    }
                    
                    // Paso 2: Ahora sí, construir las imágenes
                    echo 'Construyendo las imágenes Docker...'
                    sh 'docker-compose build'
                }
            }
        }

        stage('Levantar contenedores') {
            steps {
                script {
                    sh 'docker-compose up -d'
                }
            }
        }

        stage('Verificar contenedores') {
            steps {
                sh 'docker ps'
            }
        }
    }
}


