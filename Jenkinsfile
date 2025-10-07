pipeline {
    agent any

    stages {
        stage('Clonar repositorio') {
            steps {
                // ✅ Forma correcta y estándar.
                // Este comando utiliza la configuración del repositorio 
                // que ya definiste en el Job de Jenkins.
                checkout scm 
            }
        }

        stage('Construir imágenes Docker') {
            steps {
                script {
                    sh 'docker compose build'
                }
            }
        }

        stage('Levantar contenedores') {
            steps {
                script {
                    sh 'docker compose up -d'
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