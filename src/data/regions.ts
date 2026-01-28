import { AzureRegionInfo } from '@/types';

export const azureRegions: AzureRegionInfo[] = [
  // Americas
  { value: 'eastus', label: 'East US', geography: 'Americas' },
  { value: 'eastus2', label: 'East US 2', geography: 'Americas' },
  { value: 'westus', label: 'West US', geography: 'Americas' },
  { value: 'westus2', label: 'West US 2', geography: 'Americas' },
  { value: 'westus3', label: 'West US 3', geography: 'Americas' },
  { value: 'centralus', label: 'Central US', geography: 'Americas' },
  { value: 'northcentralus', label: 'North Central US', geography: 'Americas' },
  { value: 'southcentralus', label: 'South Central US', geography: 'Americas' },
  { value: 'westcentralus', label: 'West Central US', geography: 'Americas' },
  { value: 'canadacentral', label: 'Canada Central', geography: 'Americas' },
  { value: 'canadaeast', label: 'Canada East', geography: 'Americas' },
  { value: 'brazilsouth', label: 'Brazil South', geography: 'Americas' },
  
  // Europe
  { value: 'northeurope', label: 'North Europe', geography: 'Europe' },
  { value: 'westeurope', label: 'West Europe', geography: 'Europe' },
  { value: 'uksouth', label: 'UK South', geography: 'Europe' },
  { value: 'ukwest', label: 'UK West', geography: 'Europe' },
  { value: 'francecentral', label: 'France Central', geography: 'Europe' },
  { value: 'francesouth', label: 'France South', geography: 'Europe' },
  { value: 'germanywestcentral', label: 'Germany West Central', geography: 'Europe' },
  { value: 'norwayeast', label: 'Norway East', geography: 'Europe' },
  { value: 'switzerlandnorth', label: 'Switzerland North', geography: 'Europe' },
  { value: 'swedencentral', label: 'Sweden Central', geography: 'Europe' },
  
  // Middle East & Africa
  { value: 'uaenorth', label: 'UAE North', geography: 'Middle East' },
  { value: 'southafricanorth', label: 'South Africa North', geography: 'Africa' },
  
  // Asia Pacific
  { value: 'australiaeast', label: 'Australia East', geography: 'Asia Pacific' },
  { value: 'australiasoutheast', label: 'Australia Southeast', geography: 'Asia Pacific' },
  { value: 'australiacentral', label: 'Australia Central', geography: 'Asia Pacific' },
  { value: 'eastasia', label: 'East Asia', geography: 'Asia Pacific' },
  { value: 'southeastasia', label: 'Southeast Asia', geography: 'Asia Pacific' },
  { value: 'japaneast', label: 'Japan East', geography: 'Asia Pacific' },
  { value: 'japanwest', label: 'Japan West', geography: 'Asia Pacific' },
  { value: 'koreacentral', label: 'Korea Central', geography: 'Asia Pacific' },
  { value: 'koreasouth', label: 'Korea South', geography: 'Asia Pacific' },
  { value: 'centralindia', label: 'Central India', geography: 'Asia Pacific' },
  { value: 'westindia', label: 'West India', geography: 'Asia Pacific' },
  { value: 'southindia', label: 'South India', geography: 'Asia Pacific' },
];

export function getRegionByValue(value: string): AzureRegionInfo | undefined {
  return azureRegions.find(r => r.value === value);
}

export function getRegionsByGeography(): Record<string, AzureRegionInfo[]> {
  return azureRegions.reduce((acc, region) => {
    if (!acc[region.geography]) {
      acc[region.geography] = [];
    }
    acc[region.geography].push(region);
    return acc;
  }, {} as Record<string, AzureRegionInfo[]>);
}
