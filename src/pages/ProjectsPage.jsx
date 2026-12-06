import React from 'react';
import ProjectsSection from '../components/ProjectsSection';

/**
 * Projects Page (Route: "/projects")
 * Reuses ProjectsSection with live keyword search and MongoDB sync enabled
 */
export default function ProjectsPage() {
  return (
    <div className="animate-fade-in">
      <ProjectsSection enableSearch />
    </div>
  );
}
