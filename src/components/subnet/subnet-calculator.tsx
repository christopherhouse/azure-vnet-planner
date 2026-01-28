'use client';

import { useState, useCallback } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Subnet, VNet } from '@/types';
import { SubnetRow } from './subnet-row';
import { SubnetConfigPanel } from './subnet-config-panel';
import { parseCIDR, splitSubnet, mergeSubnets, canMergeSubnets } from '@/utils/cidr';
import { generateId } from '@/utils/id';

interface SubnetCalculatorProps {
  vnet: VNet;
  onSubnetsChange: (subnets: Subnet[]) => void;
}

export function SubnetCalculator({ vnet, onSubnetsChange }: SubnetCalculatorProps) {
  const [configSubnet, setConfigSubnet] = useState<Subnet | null>(null);
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  const cidrInfo = parseCIDR(vnet.addressSpace);

  // Initialize with the full VNet range if no subnets exist
  const subnets: Subnet[] = vnet.subnets.length > 0 
    ? vnet.subnets 
    : [{
        id: generateId(),
        name: '',
        cidr: vnet.addressSpace,
        serviceEndpoints: [],
      }];

  // Recursively find and update a subnet in the tree
  const findAndUpdateSubnet = useCallback((
    subnets: Subnet[],
    subnetId: string,
    updater: (subnet: Subnet, siblings: Subnet[], index: number) => Subnet | Subnet[] | null
  ): Subnet[] => {
    return subnets.flatMap((subnet, index) => {
      if (subnet.id === subnetId) {
        const result = updater(subnet, subnets, index);
        if (result === null) return [];
        if (Array.isArray(result)) return result;
        return [result];
      }
      if (subnet.children && subnet.children.length > 0) {
        return [{
          ...subnet,
          children: findAndUpdateSubnet(subnet.children, subnetId, updater),
        }];
      }
      return [subnet];
    });
  }, []);

  // Split a subnet into two halves
  const handleSplit = useCallback((subnetId: string) => {
    const newSubnets = findAndUpdateSubnet(subnets, subnetId, (subnet) => {
      const [first, second] = splitSubnet(subnet.cidr);
      return {
        ...subnet,
        children: [
          { id: generateId(), name: '', cidr: first, serviceEndpoints: [] },
          { id: generateId(), name: '', cidr: second, serviceEndpoints: [] },
        ],
      };
    });
    onSubnetsChange(newSubnets);
  }, [subnets, findAndUpdateSubnet, onSubnetsChange]);

  // Merge two sibling subnets
  const handleMerge = useCallback((subnetId: string, siblingId: string) => {
    // Find the parent that contains both subnets
    const findParentAndMerge = (subs: Subnet[]): Subnet[] => {
      return subs.map(subnet => {
        if (subnet.children && subnet.children.length === 2) {
          const hasTarget = subnet.children.some(c => c.id === subnetId);
          const hasSibling = subnet.children.some(c => c.id === siblingId);
          
          if (hasTarget && hasSibling) {
            // Remove children to merge back to parent
            return {
              ...subnet,
              children: undefined,
              name: '',
              description: undefined,
              template: undefined,
              delegation: undefined,
              serviceEndpoints: [],
            };
          }
        }
        if (subnet.children) {
          return { ...subnet, children: findParentAndMerge(subnet.children) };
        }
        return subnet;
      });
    };

    const newSubnets = findParentAndMerge(subnets);
    onSubnetsChange(newSubnets);
  }, [subnets, onSubnetsChange]);

  // Delete a subnet
  const handleDelete = useCallback((subnetId: string) => {
    const newSubnets = findAndUpdateSubnet(subnets, subnetId, () => null);
    onSubnetsChange(newSubnets);
  }, [subnets, findAndUpdateSubnet, onSubnetsChange]);

  // Open config panel for a subnet
  const handleConfigure = useCallback((subnet: Subnet) => {
    setConfigSubnet(subnet);
    setIsConfigOpen(true);
  }, []);

  // Save subnet configuration
  const handleSaveConfig = useCallback((subnetId: string, updates: Partial<Subnet>) => {
    const newSubnets = findAndUpdateSubnet(subnets, subnetId, (subnet) => ({
      ...subnet,
      ...updates,
    }));
    onSubnetsChange(newSubnets);
  }, [subnets, findAndUpdateSubnet, onSubnetsChange]);

  // Flatten subnets to get all leaf nodes for summary
  const flattenLeafSubnets = (subs: Subnet[]): Subnet[] => {
    return subs.flatMap(s => {
      if (s.children && s.children.length > 0) {
        return flattenLeafSubnets(s.children);
      }
      return [s];
    });
  };

  const leafSubnets = flattenLeafSubnets(subnets);
  const configuredSubnets = leafSubnets.filter(s => s.name);

  return (
    <div className="space-y-4">
      {/* VNet Summary */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            🌐 {vnet.name || 'Virtual Network'}
          </CardTitle>
          <CardDescription>
            <span className="font-mono">{vnet.addressSpace}</span>
            <span className="mx-2">•</span>
            <span>{cidrInfo.totalAddresses.toLocaleString()} total IPs</span>
            <span className="mx-2">•</span>
            <span>{configuredSubnets.length} configured subnet{configuredSubnets.length !== 1 ? 's' : ''}</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">
            Click on subnets to split them. Configure names, delegations, and service endpoints.
          </div>
        </CardContent>
      </Card>

      {/* Subnet Visualization */}
      <div className="space-y-2">
        {subnets.map((subnet, index) => (
          <SubnetRow
            key={subnet.id}
            subnet={subnet}
            depth={0}
            parentCidr={vnet.addressSpace}
            siblingSubnet={subnets[index === 0 ? 1 : 0]}
            onSplit={handleSplit}
            onMerge={handleMerge}
            onDelete={handleDelete}
            onConfigure={handleConfigure}
          />
        ))}
      </div>

      {/* Configuration Panel */}
      <SubnetConfigPanel
        subnet={configSubnet}
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        onSave={handleSaveConfig}
      />
    </div>
  );
}
