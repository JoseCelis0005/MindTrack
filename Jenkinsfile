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
                        writeFile file: 'backend/.env', text: env.ENV_FILE_CONTENT
                    }
                    
                    // ✅ PASO CRUCIAL AÑADIDO:
                    // A menudo, un archivo .dockerignore evita que .env se copie en la imagen.
                    // Este comando elimina esa restricción para asegurar que las variables se incluyan.
                    // El '|| true' asegura que el pipeline no falle si el archivo o la línea no existen.
                    echo 'Asegurando que el archivo .env se incluya en la imagen de Docker...'
                    sh 'sed -i "/\\.env/d" backend/.dockerignore || true'
                    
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

