import React, { useState, useEffect } from 'react';
import SectionHeader from './SectionHeader';
import SkillCard from './SkillCard';
import { specializations as staticSpecializations } from '../data/portfolioData';
import { backendApi, isAuthenticated, AUTH_STATE_CHANGE_EVENT } from '../services/api';

const ICON_PRESETS = {
  cpp: { iconText: 'C++', iconColor: 'cyan' },
  web: { iconText: '</>', iconColor: 'emerald' },
  hardware: { iconText: '⚡', iconColor: 'amber' },
  os: { iconText: '#_', iconColor: 'violet' }
};

function normalizeSkill(skill, idx) {
  const preset = ICON_PRESETS[skill.slug] || Object.values(ICON_PRESETS)[idx % 4];
  return {
    id: skill._id || skill.id || idx,
    badge: skill.level || 'Technical Skill',
    iconText: skill.iconText || preset.iconText,
    iconColor: skill.iconColor || preset.iconColor,
    title: skill.title,
    subtitle: skill.subtitle || (skill.slug ? `module: ${skill.slug}` : 'MongoDB Skill'),
    description: skill.description || `ცოდნის დონე: ${skill.level}`,
    tags: Array.isArray(skill.tags) ? skill.tags : []
  };
}

/**
 * Specializations / Technical Domains Section
 * Syncs with MongoDB /api/skills via Axios when authenticated, falling back gracefully
 */
export default function Specializations() {
  const [skillsList, setSkillsList] = useState(staticSpecializations);
  const [isMongoLive, setIsMongoLive] = useState(false);

  useEffect(() => {
    let active = true;

    const loadSkills = () => {
      if (!isAuthenticated()) {
        if (active) {
          setSkillsList(staticSpecializations);
          setIsMongoLive(false);
        }
        return;
      }

      backendApi
        .getSkills()
        .then(({ data }) => {
          if (active && Array.isArray(data) && data.length > 0) {
            setSkillsList(data.map(normalizeSkill));
            setIsMongoLive(true);
          }
        })
        .catch(() => {
          if (active) {
            setSkillsList(staticSpecializations);
            setIsMongoLive(false);
          }
        });
    };

    loadSkills();
    window.addEventListener(AUTH_STATE_CHANGE_EVENT, loadSkills);
    return () => {
      active = false;
      window.removeEventListener(AUTH_STATE_CHANGE_EVENT, loadSkills);
    };
  }, []);

  return (
    <section id="skills" className="scroll-mt-24 space-y-6 sm:space-y-8">
      <SectionHeader
        badge={isMongoLive ? 'სპეციალიზაცია • Live MongoDB' : 'სპეციალიზაცია & დომენები'}
        badgeColor="cyan"
        title="ტექნოლოგიური მიმართულებები"
        icon="fa-solid fa-microchip"
        description="კომპიუტერული სისტემების, ალგორითმებისა და ვებ-ტექნოლოგიების ძირითადი მიმართულებები"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {skillsList.map((spec) => (
          <SkillCard
            key={spec.id}
            badge={spec.badge}
            iconText={spec.iconText}
            iconColor={spec.iconColor}
            title={spec.title}
            subtitle={spec.subtitle}
            description={spec.description}
            tags={spec.tags}
          />
        ))}
      </div>
    </section>
  );
}
