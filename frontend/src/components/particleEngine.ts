import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

export async function initializeCanvas() {
  await initParticlesEngine(loadSlim);
  return Particles;
}
