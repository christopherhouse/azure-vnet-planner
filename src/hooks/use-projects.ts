'use client';

import { useState, useEffect, useCallback } from 'react';
import { Project, VNet, Subnet, AzureRegion } from '@/types';
import { generateId, getTimestamp } from '@/utils';

const STORAGE_KEY = 'azure-vnet-planner-projects';

function loadProjectsFromStorage(): Project[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load projects from storage:', error);
  }
  return [];
}

function saveProjectsToStorage(projects: Project[]): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch (error) {
    console.error('Failed to save projects to storage:', error);
  }
}

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    setProjects(loadProjectsFromStorage());
    setIsLoaded(true);
  }, []);

  // Save to localStorage whenever projects change
  useEffect(() => {
    if (isLoaded) {
      saveProjectsToStorage(projects);
    }
  }, [projects, isLoaded]);

  const createProject = useCallback((name: string, description?: string): Project => {
    const now = getTimestamp();
    const newProject: Project = {
      id: generateId(),
      name,
      description,
      createdAt: now,
      updatedAt: now,
      vnets: [],
    };
    
    setProjects(prev => [...prev, newProject]);
    return newProject;
  }, []);

  const updateProject = useCallback((id: string, updates: Partial<Pick<Project, 'name' | 'description'>>): void => {
    setProjects(prev => prev.map(p => 
      p.id === id 
        ? { ...p, ...updates, updatedAt: getTimestamp() }
        : p
    ));
  }, []);

  const deleteProject = useCallback((id: string): void => {
    setProjects(prev => prev.filter(p => p.id !== id));
  }, []);

  const getProject = useCallback((id: string): Project | undefined => {
    return projects.find(p => p.id === id);
  }, [projects]);

  // VNet operations
  const addVNet = useCallback((
    projectId: string, 
    name: string, 
    region: AzureRegion, 
    addressSpace: string
  ): VNet => {
    const newVNet: VNet = {
      id: generateId(),
      name,
      region,
      addressSpace,
      subnets: [],
    };

    setProjects(prev => prev.map(p => 
      p.id === projectId
        ? { ...p, vnets: [...p.vnets, newVNet], updatedAt: getTimestamp() }
        : p
    ));

    return newVNet;
  }, []);

  const updateVNet = useCallback((
    projectId: string, 
    vnetId: string, 
    updates: Partial<Pick<VNet, 'name' | 'region' | 'addressSpace'>>
  ): void => {
    setProjects(prev => prev.map(p => 
      p.id === projectId
        ? { 
            ...p, 
            vnets: p.vnets.map(v => v.id === vnetId ? { ...v, ...updates } : v),
            updatedAt: getTimestamp()
          }
        : p
    ));
  }, []);

  const deleteVNet = useCallback((projectId: string, vnetId: string): void => {
    setProjects(prev => prev.map(p => 
      p.id === projectId
        ? { ...p, vnets: p.vnets.filter(v => v.id !== vnetId), updatedAt: getTimestamp() }
        : p
    ));
  }, []);

  // Subnet operations
  const addSubnet = useCallback((
    projectId: string,
    vnetId: string,
    subnet: Omit<Subnet, 'id'>
  ): Subnet => {
    const newSubnet: Subnet = {
      ...subnet,
      id: generateId(),
    };

    setProjects(prev => prev.map(p => 
      p.id === projectId
        ? {
            ...p,
            vnets: p.vnets.map(v => 
              v.id === vnetId
                ? { ...v, subnets: [...v.subnets, newSubnet] }
                : v
            ),
            updatedAt: getTimestamp()
          }
        : p
    ));

    return newSubnet;
  }, []);

  const updateSubnet = useCallback((
    projectId: string,
    vnetId: string,
    subnetId: string,
    updates: Partial<Omit<Subnet, 'id'>>
  ): void => {
    setProjects(prev => prev.map(p => 
      p.id === projectId
        ? {
            ...p,
            vnets: p.vnets.map(v => 
              v.id === vnetId
                ? {
                    ...v,
                    subnets: v.subnets.map(s => 
                      s.id === subnetId ? { ...s, ...updates } : s
                    )
                  }
                : v
            ),
            updatedAt: getTimestamp()
          }
        : p
    ));
  }, []);

  const deleteSubnet = useCallback((
    projectId: string,
    vnetId: string,
    subnetId: string
  ): void => {
    setProjects(prev => prev.map(p => 
      p.id === projectId
        ? {
            ...p,
            vnets: p.vnets.map(v => 
              v.id === vnetId
                ? { ...v, subnets: v.subnets.filter(s => s.id !== subnetId) }
                : v
            ),
            updatedAt: getTimestamp()
          }
        : p
    ));
  }, []);

  const setVNetSubnets = useCallback((
    projectId: string,
    vnetId: string,
    subnets: Subnet[]
  ): void => {
    setProjects(prev => prev.map(p => 
      p.id === projectId
        ? {
            ...p,
            vnets: p.vnets.map(v => 
              v.id === vnetId
                ? { ...v, subnets }
                : v
            ),
            updatedAt: getTimestamp()
          }
        : p
    ));
  }, []);

  return {
    projects,
    isLoaded,
    createProject,
    updateProject,
    deleteProject,
    getProject,
    addVNet,
    updateVNet,
    deleteVNet,
    addSubnet,
    updateSubnet,
    deleteSubnet,
    setVNetSubnets,
  };
}
