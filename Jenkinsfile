pipeline {
    agent any

    triggers {
        githubPush()
    }

    parameters {
        string(name: 'BASE_URL', defaultValue: 'http://host.docker.internal:8081', description: 'Running awesome-localstack, as seen from a container')
        choice(name: 'WORKLOAD', choices: ['smoke', 'load'], description: 'smoke runs every journey once')
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {
        stage('Type check') {
            steps {
                script {
                    docker.image('node:24-alpine').inside('-u root') {
                        sh '''
                            npm ci
                            npm run typecheck
                        '''
                    }
                }
            }
        }

        stage('K6 Test') {
            steps {
                script {
                    docker.image('grafana/k6:latest').inside('--entrypoint="" --add-host=host.docker.internal:host-gateway') {
                        sh '''
                            k6 version
                            k6 run -e BASE_URL="$BASE_URL" -e WORKLOAD="$WORKLOAD" src/shopper-test.ts
                        '''
                    }
                }
            }
        }
    }
}
