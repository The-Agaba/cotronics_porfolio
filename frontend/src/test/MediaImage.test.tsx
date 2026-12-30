import { render, screen, fireEvent } from '@testing-library/react';
import { it, expect } from 'vitest';
import { MediaImage } from '../components/MediaImage';

it.each(['choose-1.png','choose-2.png','contact.jpg'])('serves %s locally even with legacy content', name => {
  render(<MediaImage src={'https://cutesolution.com/html/techvio/assets/img/' + name} alt="Section" />);
  const image = screen.getByAltText('Section');
  expect(image.getAttribute('src')).toMatch(/^\/optimized\/.*\.webp$/);
  fireEvent.error(image);
  expect(image.getAttribute('src')).toBe('/api/public/media/seed/artwork/' + name.split('.')[0] + '.webp');
});

it('selects smaller copies and retries the original when a display copy fails', () => {
  const src = '/api/public/media/seed/pdf_p13_img1.png';
  render(<MediaImage src={src} alt="Project" />);
  const image = screen.getByAltText('Project');
  expect(image.getAttribute('srcset')).toContain('.webp 360w');
  expect(image.getAttribute('src')).toMatch(/^\/optimized\//);
  fireEvent.error(image);
  expect(image).toHaveAttribute('src', src);
  expect(image).not.toHaveAttribute('srcset');
});

it('uses responsive uploads and leaves ordinary URLs alone', () => {
  const src = '/api/public/media/uploads/aab1.r1440.jpg';
  const {rerender} = render(<MediaImage src={src} alt="Photo" />);
  const image = screen.getByAltText('Photo');
  expect(image.getAttribute('srcset')).toContain('small.webp 480w');
  expect(image.getAttribute('src')).toBe(src + '.large.webp');
  rerender(<MediaImage src="/image.gif" alt="Photo" />);
  expect(image).toHaveAttribute('src', '/image.gif');
  expect(image).not.toHaveAttribute('srcset');
});
