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
                    // Usamos las credenciales de Jenkins para crear el archivo .env
                    withCredentials([string(credentialsId: 'backend-env-file', variable: 'ENV_FILE_CONTENT')]) {
                        echo 'Creando archivo .env para el backend...'
                        // ✅ CAMBIO: Usamos 'printf' en lugar de 'echo' para mayor fiabilidad
                        sh 'printf "%s" "$ENV_FILE_CONTENT" > backend/.env'
                    }
                    
                    echo 'Construyendo las imágenes Docker...'
                    sh 'docker-compose build'
                }
            }
        }

        stage('Levantar contenedores') {
            steps {
                script {
                    echo "Deteniendo y eliminando contenedores antiguos..."
                    sh 'docker-compose down'

                    echo "Levantando los nuevos contenedores..."
                    sh 'docker-compose up -d'
                }
            }
        }

        stage('Verificar contenedores') {
            steps {
                sleep(time: 5, unit: 'SECONDS')
                
                echo "Verificando los contenedores en ejecución..."
                sh 'docker ps'
            }
        }
    }
}



