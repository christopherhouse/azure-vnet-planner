import { CIDRInfo } from '@/types';

// Azure reserves 5 IP addresses per subnet:
// x.x.x.0 - Network address
// x.x.x.1 - Default gateway
// x.x.x.2, x.x.x.3 - Azure DNS
// x.x.x.255 (or last) - Broadcast
const AZURE_RESERVED_IPS = 5;

/**
 * Convert IP address string to 32-bit integer
 */
export function ipToNumber(ip: string): number {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) {
    throw new Error(`Invalid IP address: ${ip}`);
  }
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

/**
 * Convert 32-bit integer to IP address string
 */
export function numberToIp(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join('.');
}

/**
 * Calculate the network address for a given IP and prefix
 */
export function getNetworkAddress(ip: string, prefix: number): string {
  const ipNum = ipToNumber(ip);
  const mask = getNetmaskNumber(prefix);
  return numberToIp((ipNum & mask) >>> 0);
}

/**
 * Get netmask as a 32-bit integer from prefix length
 */
export function getNetmaskNumber(prefix: number): number {
  if (prefix < 0 || prefix > 32) {
    throw new Error(`Invalid prefix: ${prefix}`);
  }
  if (prefix === 0) return 0;
  return (~0 << (32 - prefix)) >>> 0;
}

/**
 * Get netmask as dotted decimal string
 */
export function getNetmask(prefix: number): string {
  return numberToIp(getNetmaskNumber(prefix));
}

/**
 * Calculate total addresses in a subnet
 */
export function getTotalAddresses(prefix: number): number {
  return Math.pow(2, 32 - prefix);
}

/**
 * Calculate usable addresses in an Azure subnet (total - 5 reserved)
 */
export function getUsableAddresses(prefix: number): number {
  const total = getTotalAddresses(prefix);
  return Math.max(0, total - AZURE_RESERVED_IPS);
}

/**
 * Get the first usable host address (network + 4 for Azure)
 */
export function getFirstUsableAddress(networkAddress: string, prefix: number): string {
  const networkNum = ipToNumber(networkAddress);
  // First usable is network + 4 (after Azure reserved)
  return numberToIp(networkNum + 4);
}

/**
 * Get the last usable host address (broadcast - 1)
 */
export function getLastUsableAddress(networkAddress: string, prefix: number): string {
  const networkNum = ipToNumber(networkAddress);
  const total = getTotalAddresses(prefix);
  // Last usable is broadcast - 1
  return numberToIp(networkNum + total - 2);
}

/**
 * Get the broadcast address
 */
export function getBroadcastAddress(networkAddress: string, prefix: number): string {
  const networkNum = ipToNumber(networkAddress);
  const total = getTotalAddresses(prefix);
  return numberToIp(networkNum + total - 1);
}

/**
 * Parse a CIDR string and return detailed info
 */
export function parseCIDR(cidr: string): CIDRInfo {
  const match = cidr.match(/^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\/(\d{1,2})$/);
  if (!match) {
    throw new Error(`Invalid CIDR notation: ${cidr}`);
  }
  
  const [, ip, prefixStr] = match;
  const prefix = parseInt(prefixStr, 10);
  
  if (prefix < 0 || prefix > 32) {
    throw new Error(`Invalid prefix length: ${prefix}`);
  }
  
  const network = getNetworkAddress(ip, prefix);
  const totalAddresses = getTotalAddresses(prefix);
  
  return {
    network,
    prefix,
    firstAddress: getFirstUsableAddress(network, prefix),
    lastAddress: getLastUsableAddress(network, prefix),
    broadcastAddress: getBroadcastAddress(network, prefix),
    totalAddresses,
    usableAddresses: getUsableAddresses(prefix),
    netmask: getNetmask(prefix),
  };
}

/**
 * Validate a CIDR string
 */
export function isValidCIDR(cidr: string): boolean {
  try {
    parseCIDR(cidr);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if one CIDR contains another
 */
export function cidrContains(parent: string, child: string): boolean {
  const parentInfo = parseCIDR(parent);
  const childInfo = parseCIDR(child);
  
  // Child prefix must be >= parent prefix (smaller or equal network)
  if (childInfo.prefix < parentInfo.prefix) {
    return false;
  }
  
  const parentNetwork = ipToNumber(parentInfo.network);
  const childNetwork = ipToNumber(childInfo.network);
  const parentMask = getNetmaskNumber(parentInfo.prefix);
  
  return (childNetwork & parentMask) === parentNetwork;
}

/**
 * Check if two CIDRs overlap
 */
export function cidrsOverlap(cidr1: string, cidr2: string): boolean {
  return cidrContains(cidr1, cidr2) || cidrContains(cidr2, cidr1);
}

/**
 * Split a subnet into two equal halves
 */
export function splitSubnet(cidr: string): [string, string] {
  const info = parseCIDR(cidr);
  
  if (info.prefix >= 29) {
    throw new Error('Cannot split subnet smaller than /29 (Azure minimum is /29)');
  }
  
  const newPrefix = info.prefix + 1;
  const halfSize = getTotalAddresses(newPrefix);
  
  const firstNetwork = info.network;
  const secondNetwork = numberToIp(ipToNumber(info.network) + halfSize);
  
  return [`${firstNetwork}/${newPrefix}`, `${secondNetwork}/${newPrefix}`];
}

/**
 * Check if two subnets can be merged (adjacent and same size)
 */
export function canMergeSubnets(cidr1: string, cidr2: string): boolean {
  const info1 = parseCIDR(cidr1);
  const info2 = parseCIDR(cidr2);
  
  // Must be same prefix length
  if (info1.prefix !== info2.prefix) {
    return false;
  }
  
  // Cannot merge /8 or larger
  if (info1.prefix <= 8) {
    return false;
  }
  
  const network1 = ipToNumber(info1.network);
  const network2 = ipToNumber(info2.network);
  const size = getTotalAddresses(info1.prefix);
  
  // Check if they're adjacent
  const smaller = Math.min(network1, network2);
  const larger = Math.max(network1, network2);
  
  if (larger - smaller !== size) {
    return false;
  }
  
  // Check if smaller network aligns on merged boundary
  const mergedPrefix = info1.prefix - 1;
  const mergedMask = getNetmaskNumber(mergedPrefix);
  
  return (smaller & mergedMask) === smaller;
}

/**
 * Merge two adjacent subnets
 */
export function mergeSubnets(cidr1: string, cidr2: string): string {
  if (!canMergeSubnets(cidr1, cidr2)) {
    throw new Error('Subnets cannot be merged');
  }
  
  const info1 = parseCIDR(cidr1);
  const info2 = parseCIDR(cidr2);
  
  const network1 = ipToNumber(info1.network);
  const network2 = ipToNumber(info2.network);
  const smallerNetwork = numberToIp(Math.min(network1, network2));
  
  return `${smallerNetwork}/${info1.prefix - 1}`;
}

/**
 * Get suggested subnet sizes based on host count needed
 */
export function suggestPrefixForHosts(hostCount: number): number {
  // Account for Azure reserved IPs
  const needed = hostCount + AZURE_RESERVED_IPS;
  
  for (let prefix = 29; prefix >= 8; prefix--) {
    if (getTotalAddresses(prefix) >= needed) {
      return prefix;
    }
  }
  
  return 8; // Maximum size
}

/**
 * Generate all possible subnet allocations within a parent CIDR
 */
export function getAvailableSubnets(
  parentCidr: string, 
  existingSubnets: string[], 
  desiredPrefix: number
): string[] {
  const parentInfo = parseCIDR(parentCidr);
  
  if (desiredPrefix <= parentInfo.prefix) {
    throw new Error('Desired prefix must be larger than parent prefix');
  }
  
  const available: string[] = [];
  const subnetSize = getTotalAddresses(desiredPrefix);
  const parentNetwork = ipToNumber(parentInfo.network);
  const parentSize = getTotalAddresses(parentInfo.prefix);
  
  for (let offset = 0; offset < parentSize; offset += subnetSize) {
    const candidateNetwork = numberToIp(parentNetwork + offset);
    const candidateCidr = `${candidateNetwork}/${desiredPrefix}`;
    
    // Check if this candidate overlaps with any existing subnet
    const overlaps = existingSubnets.some(existing => cidrsOverlap(candidateCidr, existing));
    
    if (!overlaps) {
      available.push(candidateCidr);
    }
  }
  
  return available;
}

/**
 * Format CIDR for display with address count
 */
export function formatCIDRDisplay(cidr: string): string {
  const info = parseCIDR(cidr);
  return `${cidr} (${info.usableAddresses.toLocaleString()} usable IPs)`;
}
