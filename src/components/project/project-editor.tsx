'use client';

import { ArrowLeft, Download, Settings } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Project, Subnet, AzureRegion } from '@/types';
import { VNetManager } from '@/components/vnet';

interface ProjectEditorProps {
  project: Project;
  onUpdateProject: (id: string, updates: Partial<Pick<Project, 'name' | 'description'>>) => void;
  onAddVNet: (name: string, region: AzureRegion, addressSpace: string) => void;
  onUpdateVNet: (vnetId: string, updates: Partial<{ name: string; region: AzureRegion; addressSpace: string }>) => void;
  onDeleteVNet: (vnetId: string) => void;
  onSubnetsChange: (vnetId: string, subnets: Subnet[]) => void;
  onExport: () => void;
}

export function ProjectEditor({
  project,
  onUpdateProject,
  onAddVNet,
  onUpdateVNet,
  onDeleteVNet,
  onSubnetsChange,
  onExport,
}: ProjectEditorProps) {
  return (
    <div className="space-y-6">
      {/* Project Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
            {project.description && (
              <p className="text-muted-foreground">{project.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={onExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* VNet Manager */}
      <VNetManager
        vnets={project.vnets}
        onAddVNet={onAddVNet}
        onUpdateVNet={onUpdateVNet}
        onDeleteVNet={onDeleteVNet}
        onSubnetsChange={onSubnetsChange}
      />
    </div>
  );
}
