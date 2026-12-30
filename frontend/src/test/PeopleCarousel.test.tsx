import React from 'react';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { PeopleCarousel } from '../components/PeopleCarousel';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each([['team', 4], ['testimonials', 3]] as const)(
  'centers %s until the row overflows and responds to changes in width and count',
  (kind, capacity) => {
    let width = 1300;
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => width);
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduce') || width >= Number(query.match(/\d+/)?.[0]),
    }));
    const row = (count: number) => <PeopleCarousel kind={kind}>
      {Array.from({ length: count }, (_, index) => <div key={index}>Person {index}</div>)}
    </PeopleCarousel>;
    const { container, rerender, getByRole } = render(row(1));
    expect(container.querySelectorAll('.people-row .people-card')).toHaveLength(1);
    rerender(row(capacity));
    expect(container.querySelectorAll('.people-row .people-card')).toHaveLength(capacity);
    rerender(row(capacity + 1));
    expect(container.querySelectorAll('.swiper-slide')).toHaveLength(capacity + 1);
    expect(container.querySelectorAll('.people-controls button')).toHaveLength(2);
    fireEvent.click(getByRole('button', { name: /^Next / }));
    expect(container.querySelector('.people-controls span')?.textContent).toBe('2 / ' + (capacity + 1));
    rerender(row(2));
    expect(container.querySelector('.people-controls')).toBeNull();
    width = 375;
    fireEvent(window, new Event('resize'));
    expect(container.querySelectorAll('.swiper-slide')).toHaveLength(2);
    width = 1300;
    fireEvent(window, new Event('resize'));
    expect(container.querySelectorAll('.people-row .people-card')).toHaveLength(2);
  },
);
