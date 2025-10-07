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
                    // ✅ CAMBIO AQUÍ: de "compose" a "compose"
                    sh 'docker-compose build'
                }
            }
        }

        stage('Levantar contenedores') {
            steps {
                script {
                    // ✅ CAMBIO AQUÍ: de "compose" a "compose"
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