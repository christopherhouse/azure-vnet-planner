'use client';

import { useState } from 'react';
import { Plus, Trash2, Edit2, MapPin, Network } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { VNet, Subnet, AzureRegion } from '@/types';
import { azureRegions, getRegionsByGeography, getRegionByValue } from '@/data/regions';
import { SubnetCalculator } from '@/components/subnet';
import { parseCIDR, isValidCIDR } from '@/utils/cidr';

interface VNetManagerProps {
  vnets: VNet[];
  onAddVNet: (name: string, region: AzureRegion, addressSpace: string) => void;
  onUpdateVNet: (vnetId: string, updates: Partial<VNet>) => void;
  onDeleteVNet: (vnetId: string) => void;
  onSubnetsChange: (vnetId: string, subnets: Subnet[]) => void;
}

export function VNetManager({
  vnets,
  onAddVNet,
  onUpdateVNet,
  onDeleteVNet,
  onSubnetsChange,
}: VNetManagerProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingVNet, setEditingVNet] = useState<VNet | null>(null);
  const [activeVNetId, setActiveVNetId] = useState<string | null>(vnets[0]?.id || null);

  // Form state
  const [name, setName] = useState('');
  const [region, setRegion] = useState<AzureRegion>('eastus');
  const [addressSpace, setAddressSpace] = useState('10.0.0.0/16');
  const [error, setError] = useState('');

  const regionsByGeo = getRegionsByGeography();

  const resetForm = () => {
    setName('');
    setRegion('eastus');
    setAddressSpace('10.0.0.0/16');
    setError('');
    setEditingVNet(null);
  };

  const validateForm = (): boolean => {
    if (!name.trim()) {
      setError('VNet name is required');
      return false;
    }
    if (!isValidCIDR(addressSpace)) {
      setError('Invalid CIDR notation');
      return false;
    }
    const info = parseCIDR(addressSpace);
    if (info.prefix > 29) {
      setError('VNet address space must be /29 or larger');
      return false;
    }
    // Check for overlapping address spaces with other VNets
    const overlapping = vnets.find(v => {
      if (editingVNet && v.id === editingVNet.id) return false;
      try {
        // Simple check - in real app would check actual overlap
        return v.addressSpace === addressSpace;
      } catch {
        return false;
      }
    });
    if (overlapping) {
      setError(`Address space overlaps with VNet "${overlapping.name}"`);
      return false;
    }
    setError('');
    return true;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    if (editingVNet) {
      onUpdateVNet(editingVNet.id, { name, region, addressSpace });
    } else {
      onAddVNet(name, region, addressSpace);
    }

    setIsAddDialogOpen(false);
    resetForm();
  };

  const openEditDialog = (vnet: VNet) => {
    setEditingVNet(vnet);
    setName(vnet.name);
    setRegion(vnet.region);
    setAddressSpace(vnet.addressSpace);
    setIsAddDialogOpen(true);
  };

  const activeVNet = vnets.find(v => v.id === activeVNetId);

  return (
    <div className="space-y-4">
      {/* VNet Tabs */}
      {vnets.length > 0 ? (
        <Tabs value={activeVNetId || undefined} onValueChange={setActiveVNetId}>
          <div className="flex items-center gap-2">
            <TabsList className="flex-1 justify-start overflow-x-auto">
              {vnets.map((vnet) => {
                const regionInfo = getRegionByValue(vnet.region);
                return (
                  <TabsTrigger
                    key={vnet.id}
                    value={vnet.id}
                    className="flex items-center gap-2 min-w-fit"
                  >
                    <Network className="h-4 w-4" />
                    <span>{vnet.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ({regionInfo?.label || vnet.region})
                    </span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
            <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
              setIsAddDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button size="sm" className="shrink-0">
                  <Plus className="h-4 w-4 mr-1" />
                  Add VNet
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingVNet ? 'Edit Virtual Network' : 'Add Virtual Network'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingVNet
                      ? 'Update the virtual network configuration.'
                      : 'Create a new virtual network with an address space.'}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="vnet-name">VNet Name</Label>
                    <Input
                      id="vnet-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., hub-vnet"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Azure Region</Label>
                    <Select value={region} onValueChange={(v) => setRegion(v as AzureRegion)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select region" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(regionsByGeo).map(([geo, regions]) => (
                          <SelectGroup key={geo}>
                            <SelectLabel>{geo}</SelectLabel>
                            {regions.map((r) => (
                              <SelectItem key={r.value} value={r.value}>
                                <div className="flex items-center gap-2">
                                  <MapPin className="h-3 w-3" />
                                  {r.label}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address-space">Address Space (CIDR)</Label>
                    <Input
                      id="address-space"
                      value={addressSpace}
                      onChange={(e) => setAddressSpace(e.target.value)}
                      placeholder="e.g., 10.0.0.0/16"
                      className="font-mono"
                    />
                    {isValidCIDR(addressSpace) && (
                      <p className="text-xs text-muted-foreground">
                        {parseCIDR(addressSpace).totalAddresses.toLocaleString()} total IP addresses
                      </p>
                    )}
                  </div>

                  {error && (
                    <p className="text-sm text-destructive">{error}</p>
                  )}
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSubmit}>
                    {editingVNet ? 'Update' : 'Create'} VNet
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* VNet Content */}
          {vnets.map((vnet) => (
            <TabsContent key={vnet.id} value={vnet.id} className="mt-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold">{vnet.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    <MapPin className="h-3 w-3 inline mr-1" />
                    {getRegionByValue(vnet.region)?.label || vnet.region}
                    <span className="mx-2">•</span>
                    <span className="font-mono">{vnet.addressSpace}</span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(vnet)}
                  >
                    <Edit2 className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => {
                      if (confirm(`Delete VNet "${vnet.name}"?`)) {
                        onDeleteVNet(vnet.id);
                        if (activeVNetId === vnet.id) {
                          setActiveVNetId(vnets.find(v => v.id !== vnet.id)?.id || null);
                        }
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>

              <SubnetCalculator
                vnet={vnet}
                onSubnetsChange={(subnets) => onSubnetsChange(vnet.id, subnets)}
              />
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        /* Empty state */
        <Card>
          <CardHeader className="text-center">
            <CardTitle>No Virtual Networks</CardTitle>
            <CardDescription>
              Create your first virtual network to start planning subnets.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
              setIsAddDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create VNet
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Virtual Network</DialogTitle>
                  <DialogDescription>
                    Create a new virtual network with an address space.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="vnet-name">VNet Name</Label>
                    <Input
                      id="vnet-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., hub-vnet"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Azure Region</Label>
                    <Select value={region} onValueChange={(v) => setRegion(v as AzureRegion)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select region" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(regionsByGeo).map(([geo, regions]) => (
                          <SelectGroup key={geo}>
                            <SelectLabel>{geo}</SelectLabel>
                            {regions.map((r) => (
                              <SelectItem key={r.value} value={r.value}>
                                <div className="flex items-center gap-2">
                                  <MapPin className="h-3 w-3" />
                                  {r.label}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address-space">Address Space (CIDR)</Label>
                    <Input
                      id="address-space"
                      value={addressSpace}
                      onChange={(e) => setAddressSpace(e.target.value)}
                      placeholder="e.g., 10.0.0.0/16"
                      className="font-mono"
                    />
                    {isValidCIDR(addressSpace) && (
                      <p className="text-xs text-muted-foreground">
                        {parseCIDR(addressSpace).totalAddresses.toLocaleString()} total IP addresses
                      </p>
                    )}
                  </div>

                  {error && (
                    <p className="text-sm text-destructive">{error}</p>
                  )}
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSubmit}>Create VNet</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
