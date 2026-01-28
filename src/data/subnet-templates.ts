import { SubnetTemplateConfig } from '@/types';

export const subnetTemplates: SubnetTemplateConfig[] = [
  {
    name: 'GatewaySubnet',
    displayName: 'Gateway Subnet',
    description: 'For Azure VPN Gateway or ExpressRoute Gateway. Name must be "GatewaySubnet".',
    minPrefix: 29,
    recommendedPrefix: 27,
    fixedName: 'GatewaySubnet',
    icon: '🌐',
  },
  {
    name: 'AzureBastionSubnet',
    displayName: 'Azure Bastion',
    description: 'For Azure Bastion secure RDP/SSH access. Name must be "AzureBastionSubnet".',
    minPrefix: 27,
    recommendedPrefix: 26,
    fixedName: 'AzureBastionSubnet',
    icon: '🔐',
  },
  {
    name: 'AzureFirewallSubnet',
    displayName: 'Azure Firewall',
    description: 'For Azure Firewall deployment. Name must be "AzureFirewallSubnet".',
    minPrefix: 26,
    recommendedPrefix: 26,
    fixedName: 'AzureFirewallSubnet',
    icon: '🔥',
  },
  {
    name: 'AzureFirewallManagementSubnet',
    displayName: 'Azure Firewall Management',
    description: 'For Azure Firewall forced tunneling scenarios. Name must be "AzureFirewallManagementSubnet".',
    minPrefix: 26,
    recommendedPrefix: 26,
    fixedName: 'AzureFirewallManagementSubnet',
    icon: '🛡️',
  },
  {
    name: 'RouteServerSubnet',
    displayName: 'Route Server',
    description: 'For Azure Route Server. Name must be "RouteServerSubnet".',
    minPrefix: 27,
    recommendedPrefix: 27,
    fixedName: 'RouteServerSubnet',
    icon: '🔀',
  },
  {
    name: 'ApplicationGatewaySubnet',
    displayName: 'Application Gateway',
    description: 'For Azure Application Gateway v2. Dedicated subnet recommended.',
    minPrefix: 26,
    recommendedPrefix: 24,
    icon: '⚖️',
  },
  {
    name: 'Custom',
    displayName: 'Custom Subnet',
    description: 'User-defined subnet with custom configuration.',
    minPrefix: 29,
    recommendedPrefix: 24,
    icon: '📦',
  },
];

export function getTemplateByName(name: string): SubnetTemplateConfig | undefined {
  return subnetTemplates.find(t => t.name === name);
}

export function getTemplateMinPrefix(templateName: string): number {
  const template = getTemplateByName(templateName);
  return template?.minPrefix ?? 29;
}
