import React, { useState, useEffect } from 'react';
import SectionHeader from './SectionHeader';
import ProjectCard from './ProjectCard';
import { projects as staticProjects } from '../data/portfolioData';
import { backendApi, isAuthenticated, AUTH_STATE_CHANGE_EVENT } from '../services/api';

const CATEGORY_IMAGE_MAP = {
  web: '/images/project1.svg',
  algo: '/images/project2.svg',
  hardware: '/images/project3.svg'
};

function normalizeProject(proj) {
  const category = (proj.category || 'web').toLowerCase();
  const techs = Array.isArray(proj.technologies) ? proj.technologies : [];
  return {
    id: proj._id || proj.id || proj.slug,
    category,
    title: proj.title,
    badge: proj.badge || `${category.toUpperCase()} • MongoDB`,
    badgeColor: category === 'algo' ? 'cyan' : category === 'hardware' ? 'amber' : 'emerald',
    description: proj.description,
    metrics: proj.metrics || (proj._id ? 'Live from MongoDB Atlas' : 'Local Portfolio Data'),
    technologies: Array.isArray(proj.technologies) ? proj.technologies.join(', ') : proj.technologies || '',
    tags: proj.tags || techs,
    image: proj.image || CATEGORY_IMAGE_MAP[category] || '/images/project1.svg',
    githubUrl: proj.githubUrl || 'https://github.com/AndtsI4/portfoliohw',
    demoUrl: proj.demoUrl || null,
    highlights: proj.highlights || []
  };
}

/**
 * Projects Section Component
 * Syncs live projects from Express + MongoDB (/api/projects) via Axios when authenticated
 */
export default function ProjectsSection({ enableSearch = false }) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [projectsList, setProjectsList] = useState(staticProjects);
  const [dataSource, setDataSource] = useState('local');

  useEffect(() => {
    let active = true;

    const loadProjects = () => {
      if (!isAuthenticated()) {
        if (active) {
          setProjectsList(staticProjects);
          setDataSource('local');
        }
        return;
      }

      backendApi
        .getProjects()
        .then(({ data }) => {
          if (active && Array.isArray(data) && data.length > 0) {
            setProjectsList(data.map(normalizeProject));
            setDataSource('mongodb');
          }
        })
        .catch(() => {
          if (active) {
            setProjectsList(staticProjects);
            setDataSource('local');
          }
        });
    };

    loadProjects();
    window.addEventListener(AUTH_STATE_CHANGE_EVENT, loadProjects);
    return () => {
      active = false;
      window.removeEventListener(AUTH_STATE_CHANGE_EVENT, loadProjects);
    };
  }, []);

  const filterCategories = [
    { id: 'all', label: 'ყველა' },
    { id: 'web', label: 'Web Systems' },
    { id: 'algo', label: 'Algorithms (C++)' },
    { id: 'hardware', label: 'Hardware & IoT' }
  ];

  const filteredProjects = projectsList.filter((p) => {
    const matchesFilter = filter === 'all' || p.category === filter;
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      p.title?.toLowerCase().includes(query) ||
      p.description?.toLowerCase().includes(query) ||
      p.technologies?.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  return (
    <section id="projects" className="scroll-mt-24 space-y-6 sm:space-y-8">
      <SectionHeader
        badge={dataSource === 'mongodb' ? 'პორტფოლიო • Live MongoDB' : 'პორტფოლიო & ინჟინერია'}
        badgeColor="emerald"
        title="შესრულებული პროექტები"
        icon="fa-solid fa-code-branch"
        description="პრაქტიკული ინჟინერია: ვებ-სერვერები, C++ ალგორითმული სისტემები და აპარატურული ტელემეტრია"
        action={
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-dark-900 border border-slate-800">
            {filterCategories.map((cat) => {
              const count =
                cat.id === 'all'
                  ? projectsList.length
                  : projectsList.filter((p) => p.category === cat.id).length;

              return (
                <button
                  key={cat.id}
                  onClick={() => setFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 ${
                    filter === cat.id
                      ? 'bg-tech-emerald/20 text-tech-emerald border border-tech-emerald/40 font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className="text-[10px] opacity-70 px-1 py-0.2 rounded bg-dark-950">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        }
      />

      {enableSearch && (
        <div className="relative max-w-md">
          <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs"></i>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="პროექტების ძებნა ტექნოლოგიით ან სათაურით..."
            className="w-full bg-dark-900/90 border border-slate-800 focus:border-tech-cyan rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none font-mono transition-colors"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          )}
        </div>
      )}

      <div className="space-y-6 sm:space-y-8">
        {filteredProjects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}

        {filteredProjects.length === 0 && (
          <div className="py-16 text-center text-slate-400 bg-dark-900/40 rounded-2xl border border-slate-800/80 font-mono text-xs">
            <i className="fa-regular fa-folder-open text-2xl text-slate-500 mb-2"></i>
            <p>პროექტი მოცემული ფილტრით ვერ მოიძებნა</p>
          </div>
        )}
      </div>
    </section>
  );
}
