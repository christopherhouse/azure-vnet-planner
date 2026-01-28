import { ServiceEndpointOption } from '@/types';

export const serviceEndpointOptions: ServiceEndpointOption[] = [
  {
    value: 'Microsoft.Storage',
    label: 'Azure Storage',
    description: 'Storage accounts (Blob, File, Queue, Table)',
  },
  {
    value: 'Microsoft.Sql',
    label: 'Azure SQL',
    description: 'Azure SQL Database and Azure Synapse Analytics',
  },
  {
    value: 'Microsoft.AzureActiveDirectory',
    label: 'Azure Active Directory',
    description: 'Microsoft Entra ID (Azure AD)',
  },
  {
    value: 'Microsoft.AzureCosmosDB',
    label: 'Azure Cosmos DB',
    description: 'Azure Cosmos DB accounts',
  },
  {
    value: 'Microsoft.Web',
    label: 'Azure Web Apps',
    description: 'App Service and Functions',
  },
  {
    value: 'Microsoft.KeyVault',
    label: 'Azure Key Vault',
    description: 'Key Vault for secrets, keys, and certificates',
  },
  {
    value: 'Microsoft.ServiceBus',
    label: 'Azure Service Bus',
    description: 'Service Bus namespaces',
  },
  {
    value: 'Microsoft.EventHub',
    label: 'Azure Event Hubs',
    description: 'Event Hubs namespaces',
  },
  {
    value: 'Microsoft.ContainerRegistry',
    label: 'Azure Container Registry',
    description: 'Container registries',
  },
  {
    value: 'Microsoft.CognitiveServices',
    label: 'Azure Cognitive Services',
    description: 'Cognitive Services and Azure OpenAI',
  },
  {
    value: 'Microsoft.DBforPostgreSQL',
    label: 'PostgreSQL',
    description: 'Azure Database for PostgreSQL',
  },
  {
    value: 'Microsoft.DBforMySQL',
    label: 'MySQL',
    description: 'Azure Database for MySQL',
  },
  {
    value: 'Microsoft.DBforMariaDB',
    label: 'MariaDB',
    description: 'Azure Database for MariaDB',
  },
  {
    value: 'Microsoft.AzureMonitor',
    label: 'Azure Monitor',
    description: 'Azure Monitor (Log Analytics, Application Insights)',
  },
];

export function getServiceEndpointByValue(value: string): ServiceEndpointOption | undefined {
  return serviceEndpointOptions.find(se => se.value === value);
}
