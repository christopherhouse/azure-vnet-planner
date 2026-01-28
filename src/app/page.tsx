'use client';

import { useState, useEffect } from 'react';
import { useProjects } from '@/hooks';
import { ProjectList } from '@/components/project/project-list';
import { ProjectEditor } from '@/components/project/project-editor';
import { ExportDialog } from '@/components/export';

export default function Home() {
  const {
    projects,
    isLoaded,
    createProject,
    updateProject,
    deleteProject,
    getProject,
    addVNet,
    updateVNet,
    deleteVNet,
    setVNetSubnets,
  } = useProjects();

  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isExportOpen, setIsExportOpen] = useState(false);

  const activeProject = activeProjectId ? getProject(activeProjectId) : null;

  // Handle browser back button
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const projectId = params.get('project');
      setActiveProjectId(projectId);
    };

    window.addEventListener('popstate', handlePopState);
    
    // Check initial URL
    const params = new URLSearchParams(window.location.search);
    const projectId = params.get('project');
    if (projectId && projects.find(p => p.id === projectId)) {
      setActiveProjectId(projectId);
    }

    return () => window.removeEventListener('popstate', handlePopState);
  }, [projects]);

  const handleSelectProject = (projectId: string) => {
    setActiveProjectId(projectId);
    window.history.pushState({}, '', `?project=${projectId}`);
  };

  const handleCreateProject = (name: string, description?: string) => {
    const project = createProject(name, description);
    handleSelectProject(project.id);
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (activeProject) {
    return (
      <>
        <ProjectEditor
          project={activeProject}
          onUpdateProject={updateProject}
          onAddVNet={(name, region, addressSpace) => 
            addVNet(activeProject.id, name, region, addressSpace)
          }
          onUpdateVNet={(vnetId, updates) => 
            updateVNet(activeProject.id, vnetId, updates)
          }
          onDeleteVNet={(vnetId) => 
            deleteVNet(activeProject.id, vnetId)
          }
          onSubnetsChange={(vnetId, subnets) => 
            setVNetSubnets(activeProject.id, vnetId, subnets)
          }
          onExport={() => setIsExportOpen(true)}
        />
        <ExportDialog
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          vnets={activeProject.vnets}
          projectName={activeProject.name}
        />
      </>
    );
  }

  return (
    <ProjectList
      projects={projects}
      onCreateProject={handleCreateProject}
      onSelectProject={handleSelectProject}
      onDeleteProject={deleteProject}
    />
  );
}
