using './main.bicep'

param environment = 'prod'
param location = 'eastus'
param baseName = 'vnetplanner'
// containerImage will be provided during deployment via GitHub Actions
