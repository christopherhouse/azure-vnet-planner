import { DelegationOption } from '@/types';

export const delegationOptions: DelegationOption[] = [
  {
    value: '',
    label: 'None',
    description: 'No delegation',
  },
  {
    value: 'Microsoft.Web/serverFarms',
    label: 'App Service (Web Apps)',
    description: 'Azure App Service, Web Apps, Functions with VNet integration',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.ContainerInstance/containerGroups',
    label: 'Container Instances',
    description: 'Azure Container Instances',
    minPrefix: 29,
  },
  {
    value: 'Microsoft.Sql/managedInstances',
    label: 'SQL Managed Instance',
    description: 'Azure SQL Managed Instance',
    minPrefix: 27,
  },
  {
    value: 'Microsoft.DBforPostgreSQL/flexibleServers',
    label: 'PostgreSQL Flexible Server',
    description: 'Azure Database for PostgreSQL - Flexible Server',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.DBforMySQL/flexibleServers',
    label: 'MySQL Flexible Server',
    description: 'Azure Database for MySQL - Flexible Server',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.Network/dnsResolvers',
    label: 'Private DNS Resolver',
    description: 'Azure Private DNS Resolver inbound/outbound endpoints',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.App/environments',
    label: 'Container Apps Environment',
    description: 'Azure Container Apps Environment',
    minPrefix: 23,
  },
  {
    value: 'Microsoft.ApiManagement/service',
    label: 'API Management',
    description: 'Azure API Management (VNet injection)',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.Batch/batchAccounts',
    label: 'Batch Account',
    description: 'Azure Batch compute pools',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.HardwareSecurityModules/dedicatedHSMs',
    label: 'Dedicated HSM',
    description: 'Azure Dedicated HSM',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.Netapp/volumes',
    label: 'NetApp Files',
    description: 'Azure NetApp Files',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.ServiceFabricMesh/networks',
    label: 'Service Fabric Mesh',
    description: 'Azure Service Fabric Mesh',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.Kusto/clusters',
    label: 'Azure Data Explorer',
    description: 'Azure Data Explorer (Kusto)',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.MachineLearningServices/workspaces',
    label: 'Machine Learning',
    description: 'Azure Machine Learning compute instances',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.Databricks/workspaces',
    label: 'Databricks',
    description: 'Azure Databricks workspace',
    minPrefix: 26,
  },
  {
    value: 'Microsoft.Logic/integrationServiceEnvironments',
    label: 'Logic Apps ISE',
    description: 'Logic Apps Integration Service Environment',
    minPrefix: 27,
  },
  {
    value: 'Microsoft.PowerPlatform/vnetaccesslinks',
    label: 'Power Platform',
    description: 'Power Platform VNet data gateway',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.StreamAnalytics/streamingJobs',
    label: 'Stream Analytics',
    description: 'Azure Stream Analytics',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.Orbital/orbitalGateways',
    label: 'Orbital Gateway',
    description: 'Azure Orbital Ground Station',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.LabServices/labplans',
    label: 'Lab Services',
    description: 'Azure Lab Services',
    minPrefix: 28,
  },
  {
    value: 'Microsoft.AVS/privateClouds',
    label: 'VMware Solution',
    description: 'Azure VMware Solution',
    minPrefix: 22,
  },
];

export function getDelegationByValue(value: string): DelegationOption | undefined {
  return delegationOptions.find(d => d.value === value);
}
