// Azure Container App Module
// Deploys a container app to the Container Apps environment

@description('The name of the container app')
param name string

@description('The location for the container app')
param location string = resourceGroup().location

@description('The resource ID of the Container Apps environment')
param environmentId string

@description('The container image to deploy')
param containerImage string

@description('The container registry login server')
param containerRegistryLoginServer string

@description('The container registry username')
@secure()
param containerRegistryUsername string = ''

@description('The container registry password')
@secure()
param containerRegistryPassword string = ''

@description('The target port for the container')
param targetPort int = 3000

@description('Enable external ingress')
param externalIngress bool = true

@description('CPU cores for the container')
param cpu string = '0.25'

@description('Memory for the container')
param memory string = '0.5Gi'

@description('Minimum number of replicas')
param minReplicas int = 0

@description('Maximum number of replicas')
param maxReplicas int = 3

@description('Tags to apply to the container app')
param tags object = {}

@description('Environment variables for the container')
param envVars array = []

var registrySecretName = 'registry-password'
var hasRegistryCredentials = !empty(containerRegistryUsername) && !empty(containerRegistryPassword)

resource containerApp 'Microsoft.App/containerApps@2024-03-01' = {
  name: name
  location: location
  properties: {
    environmentId: environmentId
    configuration: {
      ingress: externalIngress ? {
        external: true
        targetPort: targetPort
        transport: 'auto'
        allowInsecure: false
      } : null
      registries: hasRegistryCredentials ? [
        {
          server: containerRegistryLoginServer
          username: containerRegistryUsername
          passwordSecretRef: registrySecretName
        }
      ] : []
      secrets: hasRegistryCredentials ? [
        {
          name: registrySecretName
          value: containerRegistryPassword
        }
      ] : []
    }
    template: {
      containers: [
        {
          name: name
          image: containerImage
          resources: {
            cpu: json(cpu)
            memory: memory
          }
          env: envVars
        }
      ]
      scale: {
        minReplicas: minReplicas
        maxReplicas: maxReplicas
        rules: [
          {
            name: 'http-scaling'
            http: {
              metadata: {
                concurrentRequests: '100'
              }
            }
          }
        ]
      }
    }
  }
  tags: tags
}

@description('The resource ID of the container app')
output id string = containerApp.id

@description('The name of the container app')
output name string = containerApp.name

@description('The FQDN of the container app')
output fqdn string = externalIngress ? containerApp.properties.configuration.ingress.fqdn : ''

@description('The URL of the container app')
output url string = externalIngress ? 'https://${containerApp.properties.configuration.ingress.fqdn}' : ''
