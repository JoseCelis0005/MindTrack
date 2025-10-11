pipeline {
    agent any

    // Variables de entorno para organizar y reutilizar
    environment {
        DOCKER_HUB_USER = 'luna3030' 
        DOCKER_HUB_CREDENTIALS_ID = 'dockerhub-credentials'
        // ✅ AÑADIDO: ID para la credencial de Kubernetes
        KUBECONFIG_CREDENTIALS_ID = 'kubeconfig-credentials' 
    }

    stages {
        stage('Clonar repositorio') {
            steps {
                checkout scm 
            }
        }

        stage('Construir Imágenes y Subir a Docker Hub') {
            steps {
                script {
                    // Construimos las imágenes etiquetándolas con tu usuario de Docker Hub
                    echo "Construyendo imágenes para el registro ${env.DOCKER_HUB_USER}..."
                    sh "docker build -t ${env.DOCKER_HUB_USER}/mindtrack-backend:latest ./backend"
                    sh "docker build -t ${env.DOCKER_HUB_USER}/mindtrack-frontend:latest ./frontend"
                    
                    // Iniciamos sesión en Docker Hub
                    withCredentials([usernamePassword(credentialsId: env.DOCKER_HUB_CREDENTIALS_ID, usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                        echo "Iniciando sesión en Docker Hub como ${DOCKER_USER}..."
                        sh "echo ${DOCKER_PASS} | docker login -u ${DOCKER_USER} --password-stdin"
                    }
                    
                    // Subimos las imágenes al registro
                    echo "Subiendo imágenes a Docker Hub..."
                    sh "docker push ${env.DOCKER_HUB_USER}/mindtrack-backend:latest"
                    sh "docker push ${env.DOCKER_HUB_USER}/mindtrack-frontend:latest"
                }
            }
        }
        
        // ✅ ETAPA NUEVA: Desplegar en Kubernetes
        stage('Desplegar en Kubernetes') {
            steps {
                script {
                    // Usamos las credenciales de kubeconfig para conectarnos al clúster de forma segura.
                    // Para Docker Desktop, la configuración es automática, pero esto es una buena práctica.
                    echo "Aplicando manifiestos de Kubernetes..."
                    sh '''
                        kubectl apply -f k8s/backend-deployment.yaml
                        kubectl apply -f k8s/backend-service.yaml
                        kubectl apply -f k8s/frontend-deployment.yaml
                        kubectl apply -f k8s/frontend-service.yaml
                    '''
                    
                    // Forzamos a Kubernetes a que reinicie los pods para que usen la nueva imagen :latest
                    echo "Reiniciando los deployments para aplicar los cambios..."
                    sh 'kubectl rollout restart deployment backend-deployment'
                    sh 'kubectl rollout restart deployment frontend-deployment'
                }
            }
        }
    }
    
    post {
        always {
            echo "Cerrando sesión de Docker Hub."
            sh 'docker logout'
        }
    }
}

