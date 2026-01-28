'use client';

import { useState } from 'react';
import { Download, Copy, Check, FileJson, FileCode, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { VNet, ExportFormat } from '@/types';
import { generateTemplate, downloadTemplate, getFileExtension } from '@/utils/export-templates';

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  vnets: VNet[];
  projectName: string;
}

export function ExportDialog({ isOpen, onClose, vnets, projectName }: ExportDialogProps) {
  const [activeFormat, setActiveFormat] = useState<ExportFormat>('bicep');
  const [copied, setCopied] = useState(false);

  const template = vnets.length > 0 ? generateTemplate(vnets, activeFormat, true) : '';

  const handleCopy = async () => {
    await navigator.clipboard.writeText(template);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    downloadTemplate(vnets, activeFormat, projectName.toLowerCase().replace(/\s+/g, '-'));
  };

  const formatIcons: Record<ExportFormat, React.ReactNode> = {
    bicep: <FileCode className="h-4 w-4" />,
    arm: <FileJson className="h-4 w-4" />,
    terraform: <FileText className="h-4 w-4" />,
  };

  const formatLabels: Record<ExportFormat, string> = {
    bicep: 'Bicep',
    arm: 'ARM JSON',
    terraform: 'Terraform',
  };

  const configuredSubnets = vnets.flatMap(v => {
    const flatten = (subs: typeof v.subnets): typeof v.subnets => 
      subs.flatMap(s => s.children?.length ? flatten(s.children) : [s]);
    return flatten(v.subnets);
  }).filter(s => s.name);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Export VNet Configuration</DialogTitle>
          <DialogDescription>
            Export your VNet configuration as infrastructure as code templates.
            {configuredSubnets.length === 0 && (
              <span className="block text-amber-600 mt-1">
                ⚠️ No configured subnets found. Name your subnets to include them in the export.
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeFormat} onValueChange={(v) => setActiveFormat(v as ExportFormat)}>
          <div className="flex items-center justify-between">
            <TabsList>
              {(['bicep', 'arm', 'terraform'] as ExportFormat[]).map((format) => (
                <TabsTrigger key={format} value={format} className="flex items-center gap-2">
                  {formatIcons[format]}
                  {formatLabels[format]}
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCopy}>
                {copied ? (
                  <>
                    <Check className="h-4 w-4 mr-1" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-1" />
                    Copy
                  </>
                )}
              </Button>
              <Button size="sm" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-1" />
                Download .{getFileExtension(activeFormat)}
              </Button>
            </div>
          </div>

          {(['bicep', 'arm', 'terraform'] as ExportFormat[]).map((format) => (
            <TabsContent key={format} value={format} className="mt-4">
              <ScrollArea className="h-[400px] rounded-md border bg-muted/50">
                <pre className="p-4 text-sm font-mono whitespace-pre overflow-x-auto">
                  {vnets.length > 0 ? generateTemplate(vnets, format, true) : '// No VNets to export'}
                </pre>
              </ScrollArea>
            </TabsContent>
          ))}
        </Tabs>

        {/* Summary */}
        <div className="text-sm text-muted-foreground border-t pt-4">
          <strong>Summary:</strong> {vnets.length} VNet{vnets.length !== 1 ? 's' : ''}, {configuredSubnets.length} configured subnet{configuredSubnets.length !== 1 ? 's' : ''}
        </div>
      </DialogContent>
    </Dialog>
  );
}
