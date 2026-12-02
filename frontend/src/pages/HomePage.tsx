import React, { useEffect, useState } from 'react';
import { AboutMissionSection } from '../sections/AboutMissionSection.tsx';
import { BriefingsSection } from '../sections/BriefingsSection.tsx';
import { FaqSection } from '../sections/FaqSection.tsx';
import { HeroSection } from '../sections/HeroSection.tsx';
import { LiveAnalyzerSection } from '../sections/LiveAnalyzerSection.tsx';
import { PillarsSection } from '../sections/PillarsSection.tsx';
import { ProtectionProgramsSection } from '../sections/ProtectionProgramsSection.tsx';
import { StayConnectedSection } from '../sections/StayConnectedSection.tsx';
import { TeamSection } from '../sections/TeamSection.tsx';
import { api } from '../services/api.ts';
import type { AdvisoryRecord } from '../types/index.ts';

export function HomePage() {
  const [advisories, setAdvisories] = useState<AdvisoryRecord[]>([]);

  useEffect(() => {
    api
      .getAdvisories()
      .then((res) => setAdvisories(res.advisories.slice(0, 3)))
      .catch(() => setAdvisories([]));
  }, []);

  return (
    <div className="bg-white text-[#0D2438]">
      <HeroSection />
      <AboutMissionSection />
      <PillarsSection />
      <ProtectionProgramsSection />
      <LiveAnalyzerSection />
      <TeamSection />
      <BriefingsSection advisories={advisories} />
      <FaqSection />
      <StayConnectedSection />
    </div>
  );
}
