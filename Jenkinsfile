
pipeline {
    agent any

    stages {
        stage('Clonar repositorio') {
            steps {
                git branch: 'main',
                    url: 'https://github.com/JoseCelis0005/MindTrack.git',
                    credentialsId: 'github-token'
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