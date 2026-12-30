import React, { useEffect, useState } from 'react';
import { Swiper, SwiperSlide, useSwiper } from 'swiper/react';
import { A11y, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/a11y';

type Kind = 'team' | 'testimonials';

function capacity(kind: Kind) {
  if (kind === 'team') {
    if (window.matchMedia('(min-width: 992px)').matches) return 4;
    if (window.matchMedia('(min-width: 768px)').matches) return 3;
    return window.matchMedia('(min-width: 480px)').matches ? 2 : 1;
  }
  if (window.matchMedia('(min-width: 1200px)').matches) return 3;
  return window.matchMedia('(min-width: 768px)').matches ? 2 : 1;
}

function Controls({ label, count }: { label: string; count: number }) {
  const swiper = useSwiper();
  const [current, setCurrent] = useState(swiper.realIndex || 0);
  const [playing, setPlaying] = useState(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const update = () => setCurrent(swiper.realIndex);
    swiper.on('realIndexChange', update);
    return () => { swiper.off('realIndexChange', update); };
  }, [swiper]);

  return <div className="people-controls">
    <button type="button" aria-label={`Previous ${label}`} onClick={() => swiper.slidePrev()}>
      <i className="bi bi-chevron-left" aria-hidden="true" />
    </button>
    <span>{current + 1} / {count}</span>
    <button type="button" aria-label={`Next ${label}`} onClick={() => swiper.slideNext()}>
      <i className="bi bi-chevron-right" aria-hidden="true" />
    </button>
    <button type="button" aria-label={`${playing ? 'Pause' : 'Play'} ${label} slideshow`}
      onClick={() => {
        if (playing) swiper.autoplay.stop();
        else swiper.autoplay.start();
        setPlaying(!playing);
      }}>
      <i className={playing ? 'bi bi-pause-fill' : 'bi bi-play-fill'} aria-hidden="true" />
    </button>
  </div>;
}

export function PeopleCarousel({ kind, children }: { kind: Kind; children: React.ReactElement[] }) {
  const [slots, setSlots] = useState(() => capacity(kind));
  useEffect(() => {
    const resize = () => setSlots(capacity(kind));
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [kind]);
  const label = kind === 'team' ? 'team member' : 'testimonial';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gap = slots === 4 || kind === 'testimonials' ? 24 : 16;
  if (!children.length) return null;
  if (children.length <= slots) {
    return <div className="people-row" style={{ gap }}>
      {children.map(card => <div className="people-card" key={card.key}
        style={{ width: `calc((100% - ${gap * (slots - 1)}px) / ${slots})` }}>{card}</div>)}
    </div>;
  }
  return (
    <Swiper key={`${slots}-${children.length}`} className="people-slider"
      modules={[Autoplay, A11y]} slidesPerView={slots} spaceBetween={gap}
      loop speed={reducedMotion ? 0 : 550}
      autoplay={reducedMotion ? false : { delay: kind === 'team' ? 5500 : 7500,
        pauseOnMouseEnter: true, disableOnInteraction: false }}
      a11y={{ containerMessage: kind === 'team' ? 'Team members' : 'Client feedback' }}>
      {children.map(card => <SwiperSlide key={card.key} className="people-card">{card}</SwiperSlide>)}
      <div slot="container-end">
        <Controls label={label} count={children.length} />
      </div>
    </Swiper>
  );
}
