pipeline {
    agent any

    environment {
        DOCKER_IMAGE_BRESIL = 'futurekawa-backend-bresil'
        DOCKER_IMAGE_SIEGE  = 'futurekawa-backend-siege'
    }

    stages {

        stage('📥 Checkout') {
            steps {
                checkout scm
                echo '✅ Code récupéré depuis Git'
            }
        }

        stage('📦 Install Dependencies') {
            parallel {
                stage('Backend Brésil') {
                    steps {
                        dir('backend-bresil') {
                            sh 'npm install'
                        }
                    }
                }
                stage('Backend Siège') {
                    steps {
                        dir('backend-siege') {
                            sh 'npm install'
                        }
                    }
                }
                stage('Frontend') {
                    steps {
                        dir('frontend') {
                            sh 'npm install'
                        }
                    }
                }
            }
        }

        stage('🧪 Tests') {
            parallel {
                stage('Tests Backend Brésil') {
                    steps {
                        dir('backend-bresil') {
                            sh 'npm test -- --forceExit --coverage'
                        }
                    }
                    post {
                        always {
                            junit 'backend-bresil/coverage/junit.xml'
                        }
                    }
                }
                stage('Tests Frontend') {
                    steps {
                        dir('frontend') {
                            sh 'CI=true npm test -- --coverage'
                        }
                    }
                }
            }
        }

        stage('🐳 Build Docker Images') {
            parallel {
                stage('Build Backend Brésil') {
                    steps {
                        dir('backend-bresil') {
                            sh "docker build -t ${DOCKER_IMAGE_BRESIL}:${BUILD_NUMBER} ."
                            sh "docker tag ${DOCKER_IMAGE_BRESIL}:${BUILD_NUMBER} ${DOCKER_IMAGE_BRESIL}:latest"
                        }
                    }
                }
                stage('Build Backend Siège') {
                    steps {
                        dir('backend-siege') {
                            sh "docker build -t ${DOCKER_IMAGE_SIEGE}:${BUILD_NUMBER} ."
                            sh "docker tag ${DOCKER_IMAGE_SIEGE}:${BUILD_NUMBER} ${DOCKER_IMAGE_SIEGE}:latest"
                        }
                    }
                }
            }
        }

        stage('🚀 Deploy Demo') {
            when { branch 'main' }
            steps {
                dir('backend-bresil') {
                    sh 'docker compose down || true'
                    sh 'docker compose up -d'
                }
                echo '✅ Déploiement démo effectué'
            }
        }
    }

    post {
        success {
            echo '✅ Pipeline réussi !'
        }
        failure {
            echo '❌ Pipeline échoué — vérifier les logs'
        }
        always {
            sh 'docker image prune -f || true'
        }
    }
}
