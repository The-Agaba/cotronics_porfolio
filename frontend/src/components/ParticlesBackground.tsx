import React, { useEffect, useState } from 'react';
import type ParticleCanvas from '@tsparticles/react';

let engine: Promise<typeof ParticleCanvas> | undefined;
function loadCanvas() {
  return engine ??= import('./particleEngine').then(module => module.initializeCanvas());
}

export const ParticlesBackground: React.FC<{ id?: string }> = ({ id = 'tsparticles-hero' }) => {
  const [Particles, setParticles] = useState<typeof ParticleCanvas>();
  const hero = id === 'tsparticles-hero';
  const banner = hero || id.startsWith('tsparticles-banner-');
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (reducedMotion) return;
    let active = true;
    loadCanvas().then(canvas => {
      if (active) setParticles(() => canvas);
    }).catch(() => { engine = undefined; });
    return () => { active = false; };
  }, [reducedMotion]);

  if (reducedMotion || !Particles) return null;

  return (
    <Particles
      id={id}
      className="particles-layer"
      options={{
        fullScreen: { enable: false },
        fpsLimit: 60,
        particles: {
          number: { value: hero ? 84 : banner ? 72 : 55, density: { enable: true } },
          collisions: { enable: banner, mode: 'bounce' },
          color: { value: ['#ffffff', '#F7921C', '#AB1F23'] },
          opacity: { value: 0.35 },
          size: { value: { min: 1, max: 3 } },
          links: { enable: true, color: '#ffffff', opacity: 0.16, distance: banner ? 145 : 130 },
          move: { enable: true, speed: 1.1, outModes: { default: 'bounce' } },
        },
        detectRetina: true,
      }}
    />
  );
};
