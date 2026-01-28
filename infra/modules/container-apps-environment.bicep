// Azure Container Apps Environment Module
// Provides a managed environment for running container apps

@description('The name of the Container Apps environment')
param name string

@description('The location for the environment')
param location string = resourceGroup().location

@description('Tags to apply to the environment')
param tags object = {}

@description('Log Analytics workspace resource ID for logging')
param logAnalyticsWorkspaceId string = ''

// Create Log Analytics workspace if not provided
resource logAnalytics 'Microsoft.OperationalInsights/workspaces@2023-09-01' = if (empty(logAnalyticsWorkspaceId)) {
  name: '${name}-logs'
  location: location
  properties: {
    sku: {
      name: 'PerGB2018'
    }
    retentionInDays: 30
  }
  tags: tags
}

resource environment 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: name
  location: location
  properties: {
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsConfiguration: {
        customerId: empty(logAnalyticsWorkspaceId) ? logAnalytics.properties.customerId : reference(logAnalyticsWorkspaceId, '2023-09-01').customerId
        sharedKey: empty(logAnalyticsWorkspaceId) ? logAnalytics.listKeys().primarySharedKey : listKeys(logAnalyticsWorkspaceId, '2023-09-01').primarySharedKey
      }
    }
    zoneRedundant: false
  }
  tags: tags
}

@description('The resource ID of the Container Apps environment')
output id string = environment.id

@description('The name of the Container Apps environment')
output name string = environment.name

@description('The default domain of the Container Apps environment')
output defaultDomain string = environment.properties.defaultDomain
