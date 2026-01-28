// Azure Container Registry Module
// Provides a container registry for storing Docker images

@description('The name of the container registry')
param name string

@description('The location for the registry')
param location string = resourceGroup().location

@description('The SKU for the container registry')
@allowed(['Basic', 'Standard', 'Premium'])
param sku string = 'Basic'

@description('Enable admin user for the registry')
param adminUserEnabled bool = true

@description('Tags to apply to the registry')
param tags object = {}

resource acr 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: name
  location: location
  sku: {
    name: sku
  }
  properties: {
    adminUserEnabled: adminUserEnabled
    publicNetworkAccess: 'Enabled'
  }
  tags: tags
}

@description('The resource ID of the container registry')
output id string = acr.id

@description('The login server URL of the container registry')
output loginServer string = acr.properties.loginServer

@description('The name of the container registry')
output name string = acr.name
