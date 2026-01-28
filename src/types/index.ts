// Core types for Azure VNet Planner

export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  vnets: VNet[];
}

export interface VNet {
  id: string;
  name: string;
  region: AzureRegion;
  addressSpace: string; // CIDR notation e.g., "10.0.0.0/16"
  subnets: Subnet[];
}

export interface Subnet {
  id: string;
  name: string;
  description?: string;
  cidr: string; // CIDR notation e.g., "10.0.1.0/24"
  template?: SubnetTemplate;
  delegation?: string;
  serviceEndpoints: string[];
  // Computed properties
  addressCount?: number;
  usableAddresses?: number;
  firstAddress?: string;
  lastAddress?: string;
  // UI state
  children?: Subnet[];
  isExpanded?: boolean;
}

export type SubnetTemplate = 
  | 'GatewaySubnet'
  | 'AzureBastionSubnet'
  | 'AzureFirewallSubnet'
  | 'AzureFirewallManagementSubnet'
  | 'RouteServerSubnet'
  | 'ApplicationGatewaySubnet'
  | 'Custom';

export interface SubnetTemplateConfig {
  name: SubnetTemplate;
  displayName: string;
  description: string;
  minPrefix: number;
  recommendedPrefix: number;
  fixedName?: string; // Some Azure subnets require specific names
  requiredDelegation?: string;
  icon: string;
}

export interface DelegationOption {
  value: string;
  label: string;
  description: string;
  minPrefix?: number;
}

export interface ServiceEndpointOption {
  value: string;
  label: string;
  description: string;
}

// Azure regions with display names
export type AzureRegion = 
  | 'eastus'
  | 'eastus2'
  | 'westus'
  | 'westus2'
  | 'westus3'
  | 'centralus'
  | 'northcentralus'
  | 'southcentralus'
  | 'westcentralus'
  | 'canadacentral'
  | 'canadaeast'
  | 'brazilsouth'
  | 'northeurope'
  | 'westeurope'
  | 'uksouth'
  | 'ukwest'
  | 'francecentral'
  | 'francesouth'
  | 'germanywestcentral'
  | 'norwayeast'
  | 'switzerlandnorth'
  | 'swedencentral'
  | 'uaenorth'
  | 'southafricanorth'
  | 'australiaeast'
  | 'australiasoutheast'
  | 'australiacentral'
  | 'eastasia'
  | 'southeastasia'
  | 'japaneast'
  | 'japanwest'
  | 'koreacentral'
  | 'koreasouth'
  | 'centralindia'
  | 'westindia'
  | 'southindia';

export interface AzureRegionInfo {
  value: AzureRegion;
  label: string;
  geography: string;
}

// CIDR calculation types
export interface CIDRInfo {
  network: string;
  prefix: number;
  firstAddress: string;
  lastAddress: string;
  broadcastAddress: string;
  totalAddresses: number;
  usableAddresses: number; // Total - 5 reserved by Azure
  netmask: string;
}

// Export format types
export type ExportFormat = 'arm' | 'bicep' | 'terraform';

export interface ExportOptions {
  format: ExportFormat;
  includeComments: boolean;
  vnetIds?: string[]; // If not provided, export all
}
