pipeline {
    agent any

    // Variables de entorno para organizar y reutilizar
    environment {
        // Usamos tu nombre de usuario real de Docker Hub
        DOCKER_HUB_USER = 'luna3030' 
        // El ID de la credencial para las variables de Supabase
        BACKEND_ENV_CREDENTIALS_ID = 'backend-env-file' 
        // El ID de la credencial para Docker Hub
        DOCKER_HUB_CREDENTIALS_ID = 'dockerhub-credentials' 
    }

    stages {
        stage('Clonar repositorio') {
            steps {
                checkout scm 
            }
        }

        stage('Preparar y Construir Imágenes') {
            steps {
                script {
                    // 1. Creamos el archivo .env en la carpeta del backend.
                    //    Esto es necesario para que el comando 'docker build' lo copie en la imagen.
                    withCredentials([string(credentialsId: env.BACKEND_ENV_CREDENTIALS_ID, variable: 'ENV_FILE_CONTENT')]) {
                        echo 'Creando archivo .env en la carpeta del backend...'
                        writeFile file: 'backend/.env', text: env.ENV_FILE_CONTENT
                    }
                    
                    // 2. Construimos las imágenes, pero ahora les ponemos el "tag" correcto
                    //    con tu nombre de usuario para poder subirlas a Docker Hub.
                    echo "Construyendo imágenes para el registro ${env.DOCKER_HUB_USER}..."
                    sh "docker build -t ${env.DOCKER_HUB_USER}/mindtrack-backend:latest ./backend"
                    sh "docker build -t ${env.DOCKER_HUB_USER}/mindtrack-frontend:latest ./frontend"
                }
            }
        }

        stage('Subir Imágenes a Docker Hub') {
            steps {
                script {
                    // 3. Usamos las credenciales de Jenkins para iniciar sesión en Docker Hub
                    withCredentials([usernamePassword(credentialsId: env.DOCKER_HUB_CREDENTIALS_ID, usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                        echo "Iniciando sesión en Docker Hub como ${DOCKER_USER}..."
                        sh "echo ${DOCKER_PASS} | docker login -u ${DOCKER_USER} --password-stdin"
                    }
                    
                    // 4. Empujamos las imágenes al registro público
                    echo "Subiendo imágenes a Docker Hub..."
                    sh "docker push ${env.DOCKER_HUB_USER}/mindtrack-backend:latest"
                    sh "docker push ${env.DOCKER_HUB_USER}/mindtrack-frontend:latest"
                }
            }
        }
    }
    
    // El bloque 'post' se ejecuta siempre al final del pipeline
    post {
        always {
            // Es una buena práctica cerrar siempre la sesión por seguridad
            echo "Cerrando sesión de Docker Hub."
            sh 'docker logout'
        }
    }
}

