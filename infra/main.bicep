// Azure VNet Planner - Main Infrastructure Template
// Deploys Azure Container Apps infrastructure for the VNet Planner application

targetScope = 'resourceGroup'

@description('The environment name (dev, prod)')
@allowed(['dev', 'prod'])
param environment string

@description('The location for all resources')
param location string = resourceGroup().location

@description('The base name for resources')
param baseName string = 'vnetplanner'

@description('The container image to deploy')
param containerImage string = ''

@description('Container registry username (optional, for ACR auth)')
@secure()
param containerRegistryUsername string = ''

@description('Container registry password (optional, for ACR auth)')
@secure()
param containerRegistryPassword string = ''

// Naming convention
var resourceSuffix = '${baseName}-${environment}'
var acrName = replace('acr${baseName}${environment}', '-', '')
var acaEnvName = 'acaenv-${resourceSuffix}'
var acaAppName = 'aca-${resourceSuffix}'

var tags = {
  application: 'azure-vnet-planner'
  environment: environment
  managedBy: 'bicep'
}

// Container Registry (shared across environments in prod, separate in dev)
module acr 'modules/container-registry.bicep' = {
  name: 'acr-deployment'
  params: {
    name: acrName
    location: location
    sku: environment == 'prod' ? 'Standard' : 'Basic'
    adminUserEnabled: true
    tags: tags
  }
}

// Container Apps Environment
module acaEnvironment 'modules/container-apps-environment.bicep' = {
  name: 'aca-environment-deployment'
  params: {
    name: acaEnvName
    location: location
    tags: tags
  }
}

// Container App (only deploy if image is provided)
module acaApp 'modules/container-app.bicep' = if (!empty(containerImage)) {
  name: 'aca-app-deployment'
  params: {
    name: acaAppName
    location: location
    environmentId: acaEnvironment.outputs.id
    containerImage: containerImage
    containerRegistryLoginServer: acr.outputs.loginServer
    containerRegistryUsername: !empty(containerRegistryUsername) ? containerRegistryUsername : acr.outputs.name
    containerRegistryPassword: containerRegistryPassword
    targetPort: 3000
    externalIngress: true
    cpu: environment == 'prod' ? '0.5' : '0.25'
    memory: environment == 'prod' ? '1Gi' : '0.5Gi'
    minReplicas: environment == 'prod' ? 1 : 0
    maxReplicas: environment == 'prod' ? 5 : 3
    tags: tags
    envVars: [
      {
        name: 'NODE_ENV'
        value: 'production'
      }
    ]
  }
}

// Outputs
@description('The login server URL of the container registry')
output acrLoginServer string = acr.outputs.loginServer

@description('The name of the container registry')
output acrName string = acr.outputs.name

@description('The name of the Container Apps environment')
output acaEnvironmentName string = acaEnvironment.outputs.name

@description('The URL of the deployed container app')
output acaAppUrl string = !empty(containerImage) ? acaApp.outputs.url : ''

@description('The FQDN of the deployed container app')
output acaAppFqdn string = !empty(containerImage) ? acaApp.outputs.fqdn : ''
