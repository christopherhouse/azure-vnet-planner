'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Subnet, SubnetTemplate } from '@/types';
import { subnetTemplates, getTemplateByName } from '@/data/subnet-templates';
import { delegationOptions } from '@/data/delegations';
import { serviceEndpointOptions } from '@/data/service-endpoints';
import { parseCIDR } from '@/utils/cidr';

interface SubnetConfigPanelProps {
  subnet: Subnet | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (subnetId: string, updates: Partial<Subnet>) => void;
}

export function SubnetConfigPanel({
  subnet,
  isOpen,
  onClose,
  onSave,
}: SubnetConfigPanelProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [template, setTemplate] = useState<SubnetTemplate>('Custom');
  const [delegation, setDelegation] = useState('');
  const [selectedEndpoints, setSelectedEndpoints] = useState<string[]>([]);

  // Reset form when subnet changes
  useEffect(() => {
    if (subnet) {
      setName(subnet.name || '');
      setDescription(subnet.description || '');
      setTemplate(subnet.template || 'Custom');
      setDelegation(subnet.delegation || '');
      setSelectedEndpoints(subnet.serviceEndpoints || []);
    }
  }, [subnet]);

  if (!subnet) return null;

  const cidrInfo = parseCIDR(subnet.cidr);
  const templateConfig = getTemplateByName(template);
  
  // Check if template requires a fixed name
  const isNameLocked = templateConfig?.fixedName !== undefined;
  const effectiveName = isNameLocked ? templateConfig!.fixedName! : name;

  const handleSave = () => {
    onSave(subnet.id, {
      name: effectiveName,
      description,
      template,
      delegation,
      serviceEndpoints: selectedEndpoints,
    });
    onClose();
  };

  const toggleEndpoint = (endpoint: string) => {
    setSelectedEndpoints(prev =>
      prev.includes(endpoint)
        ? prev.filter(e => e !== endpoint)
        : [...prev, endpoint]
    );
  };

  const handleTemplateChange = (newTemplate: SubnetTemplate) => {
    setTemplate(newTemplate);
    const config = getTemplateByName(newTemplate);
    if (config?.fixedName) {
      setName(config.fixedName);
    }
    if (config?.requiredDelegation) {
      setDelegation(config.requiredDelegation);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            {templateConfig?.icon} Configure Subnet
          </SheetTitle>
          <SheetDescription>
            <span className="font-mono">{subnet.cidr}</span>
            <span className="mx-2">•</span>
            <span>{cidrInfo.usableAddresses.toLocaleString()} usable IPs</span>
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Template Selection */}
          <div className="space-y-2">
            <Label>Subnet Template</Label>
            <Select value={template} onValueChange={(v) => handleTemplateChange(v as SubnetTemplate)}>
              <SelectTrigger>
                <SelectValue placeholder="Select template" />
              </SelectTrigger>
              <SelectContent>
                {subnetTemplates.map((t) => (
                  <SelectItem 
                    key={t.name} 
                    value={t.name}
                    disabled={cidrInfo.prefix > t.minPrefix}
                  >
                    <div className="flex items-center gap-2">
                      <span>{t.icon}</span>
                      <span>{t.displayName}</span>
                      <span className="text-xs text-muted-foreground">
                        (min /{t.minPrefix})
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {templateConfig && (
              <p className="text-xs text-muted-foreground">
                {templateConfig.description}
              </p>
            )}
          </div>

          {/* Subnet Name */}
          <div className="space-y-2">
            <Label htmlFor="subnet-name">Subnet Name</Label>
            <Input
              id="subnet-name"
              value={effectiveName}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., app-subnet"
              disabled={isNameLocked}
            />
            {isNameLocked && (
              <p className="text-xs text-muted-foreground">
                This template requires a specific subnet name.
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="subnet-description">Description (optional)</Label>
            <Input
              id="subnet-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the subnet's purpose"
            />
          </div>

          {/* Delegation */}
          <div className="space-y-2">
            <Label>Delegation</Label>
            <Select value={delegation} onValueChange={setDelegation}>
              <SelectTrigger>
                <SelectValue placeholder="No delegation" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Delegation Options</SelectLabel>
                  {delegationOptions.map((d) => (
                    <SelectItem
                      key={d.value}
                      value={d.value || 'none'}
                      disabled={d.minPrefix !== undefined && cidrInfo.prefix > d.minPrefix}
                    >
                      <div className="flex flex-col">
                        <span>{d.label}</span>
                        {d.minPrefix && (
                          <span className="text-xs text-muted-foreground">
                            min /{d.minPrefix}
                          </span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {/* Service Endpoints */}
          <div className="space-y-2">
            <Label>Service Endpoints</Label>
            <div className="flex flex-wrap gap-2 p-3 border rounded-md bg-muted/50 min-h-[60px]">
              {selectedEndpoints.length === 0 ? (
                <span className="text-sm text-muted-foreground">
                  No service endpoints selected
                </span>
              ) : (
                selectedEndpoints.map((ep) => {
                  const epInfo = serviceEndpointOptions.find(s => s.value === ep);
                  return (
                    <Badge
                      key={ep}
                      variant="secondary"
                      className="cursor-pointer hover:bg-destructive/20"
                      onClick={() => toggleEndpoint(ep)}
                    >
                      {epInfo?.label || ep}
                      <X className="ml-1 h-3 w-3" />
                    </Badge>
                  );
                })
              )}
            </div>
            <div className="max-h-[200px] overflow-y-auto border rounded-md">
              {serviceEndpointOptions.map((se) => (
                <button
                  key={se.value}
                  type="button"
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors ${
                    selectedEndpoints.includes(se.value) ? 'bg-primary/10' : ''
                  }`}
                  onClick={() => toggleEndpoint(se.value)}
                >
                  <div className="font-medium">{se.label}</div>
                  <div className="text-xs text-muted-foreground">{se.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              Save Changes
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
