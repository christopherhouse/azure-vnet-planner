'use client';

import { useState } from 'react';
import { ChevronRight, ChevronDown, Split, Merge, Trash2, Settings, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { Subnet } from '@/types';
import { parseCIDR, splitSubnet, canMergeSubnets } from '@/utils/cidr';
import { getTemplateByName } from '@/data/subnet-templates';

interface SubnetRowProps {
  subnet: Subnet;
  depth: number;
  parentCidr?: string;
  siblingSubnet?: Subnet;
  onSplit: (subnetId: string) => void;
  onMerge: (subnetId: string, siblingId: string) => void;
  onDelete: (subnetId: string) => void;
  onConfigure: (subnet: Subnet) => void;
  isLastChild?: boolean;
}

// Color palette for different subnet depths
const depthColors = [
  'bg-blue-500/20 border-blue-500/50 hover:bg-blue-500/30',
  'bg-emerald-500/20 border-emerald-500/50 hover:bg-emerald-500/30',
  'bg-amber-500/20 border-amber-500/50 hover:bg-amber-500/30',
  'bg-purple-500/20 border-purple-500/50 hover:bg-purple-500/30',
  'bg-rose-500/20 border-rose-500/50 hover:bg-rose-500/30',
  'bg-cyan-500/20 border-cyan-500/50 hover:bg-cyan-500/30',
];

export function SubnetRow({
  subnet,
  depth,
  parentCidr,
  siblingSubnet,
  onSplit,
  onMerge,
  onDelete,
  onConfigure,
  isLastChild,
}: SubnetRowProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  
  const cidrInfo = parseCIDR(subnet.cidr);
  const hasChildren = subnet.children && subnet.children.length > 0;
  const canSplit = cidrInfo.prefix < 29; // Azure minimum is /29
  const canMerge = siblingSubnet && canMergeSubnets(subnet.cidr, siblingSubnet.cidr);
  
  const template = subnet.template ? getTemplateByName(subnet.template) : null;
  const colorClass = depthColors[depth % depthColors.length];
  
  // Check for warnings
  const warnings: string[] = [];
  if (template && cidrInfo.prefix > template.minPrefix) {
    warnings.push(`Subnet too small for ${template.displayName}. Minimum: /${template.minPrefix}`);
  }
  if (cidrInfo.usableAddresses < 1) {
    warnings.push('No usable IP addresses in this subnet');
  }

  return (
    <TooltipProvider>
      <div className="select-none">
        {/* Subnet Bar */}
        <div
          className={cn(
            'group relative flex items-center gap-2 rounded-md border-2 p-2 transition-all cursor-pointer',
            colorClass,
            hasChildren && 'rounded-b-none border-b-0'
          )}
          style={{ marginLeft: `${depth * 1.5}rem` }}
        >
          {/* Expand/Collapse for subnets with children */}
          {hasChildren ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 shrink-0"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          ) : (
            <div className="w-6" />
          )}

          {/* Template icon */}
          {template && (
            <span className="text-lg" title={template.displayName}>
              {template.icon}
            </span>
          )}

          {/* Subnet info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold text-sm">
                {subnet.cidr}
              </span>
              {subnet.name && (
                <Badge variant="secondary" className="text-xs truncate max-w-[150px]">
                  {subnet.name}
                </Badge>
              )}
              {warnings.length > 0 && (
                <Tooltip>
                  <TooltipTrigger>
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <ul className="text-xs space-y-1">
                      {warnings.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
            <div className="text-xs text-muted-foreground">
              {cidrInfo.network} - {cidrInfo.broadcastAddress} | {cidrInfo.usableAddresses.toLocaleString()} usable IPs
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {canSplit && !hasChildren && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSplit(subnet.id);
                    }}
                  >
                    <Split className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Split subnet</TooltipContent>
              </Tooltip>
            )}
            
            {canMerge && siblingSubnet && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={(e) => {
                      e.stopPropagation();
                      onMerge(subnet.id, siblingSubnet.id);
                    }}
                  >
                    <Merge className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Merge with sibling</TooltipContent>
              </Tooltip>
            )}
            
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={(e) => {
                    e.stopPropagation();
                    onConfigure(subnet);
                  }}
                >
                  <Settings className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Configure subnet</TooltipContent>
            </Tooltip>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(subnet.id);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Delete subnet</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Children */}
        {hasChildren && isExpanded && (
          <div
            className={cn(
              'border-l-2 border-r-2 border-b-2 rounded-b-md pb-2 pt-2',
              colorClass.replace('hover:bg-', 'hover:border-')
            )}
            style={{ marginLeft: `${depth * 1.5}rem` }}
          >
            {subnet.children!.map((child, index) => (
              <SubnetRow
                key={child.id}
                subnet={child}
                depth={depth + 1}
                parentCidr={subnet.cidr}
                siblingSubnet={subnet.children![index === 0 ? 1 : 0]}
                onSplit={onSplit}
                onMerge={onMerge}
                onDelete={onDelete}
                onConfigure={onConfigure}
                isLastChild={index === subnet.children!.length - 1}
              />
            ))}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
