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
                    withCredentials([string(credentialsId: 'backend-env-file', variable: 'ENV_FILE_CONTENT')]) {
                        echo 'Creando archivo .env para el backend...'
                        sh 'echo "$ENV_FILE_CONTENT" > backend/.env'
                    }
                    
                    echo 'Construyendo las imágenes Docker...'
                    sh 'docker-compose build'
                }
            }
        }

        stage('Levantar contenedores') {
            steps {
                script {
                    // ✅ PASO AÑADIDO: Limpiar cualquier ejecución anterior
                    echo "Deteniendo y eliminando contenedores antiguos..."
                    sh 'docker-compose down'

                    // Ahora sí, levantar los nuevos contenedores
                    echo "Levantando los nuevos contenedores..."
                    sh 'docker-compose up -d'
                }
            }
        }

        stage('Verificar contenedores') {
            steps {
                // Pequeña pausa para dar tiempo a que los contenedores se estabilicen
                sleep(time: 5, unit: 'SECONDS')
                
                echo "Verificando los contenedores en ejecución..."
                sh 'docker ps'
            }
        }
    }
}

