import { Portrait } from '../components/Portrait';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { PortfolioPreview } from '../components/PortfolioPreview';
import { FramedImage } from '../components/FramedImage';
import { PortfolioFields } from '../admin/PortfolioFields';
import { ContactFormBox } from '../components/ContactFormBox';

const project = { title: 'Remote monitor', summary: 'Embedded systems', mediaUrl: '/cover.jpg' };

describe('Project previews', () => {
  it('uses a single static website link, then the backup image, then a stable placeholder', () => {
    const { container } = render(<PortfolioPreview item={{ ...project, projectType: 'WEBSITE',
      liveUrl: 'https://example.org/work', previewImageUrl: 'https://example.org/share.png' }} />);
    expect(container.querySelector('iframe')).toBeNull();
    expect(screen.getByRole('link')).toHaveAttribute('href', 'https://example.org/work');
    expect(screen.getByText('example.org')).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.org/share.png');
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByRole('img')).toHaveAttribute('src', '/cover.jpg');
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByText('Website preview unavailable')).toBeInTheDocument();
    expect(screen.getByRole('link')).toBeInTheDocument();
  });

  it.each(['#', '', 'javascript:alert(1)', 'https://me:pw@example.org'])('treats %s as an image only', liveUrl => {
    render(<PortfolioPreview item={{ ...project, liveUrl }} />);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByRole('img')).toHaveAttribute('src', '/cover.jpg');
  });

  it('ignores residual links for a product', () => {
    render(<PortfolioPreview item={{ ...project, projectType: 'PRODUCT', liveUrl: 'https://example.org' }} />);
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('does not label a missing product image as a failed website', () => {
    render(<PortfolioPreview item={{ ...project, projectType: 'PRODUCT', mediaUrl: '' }} />);
    expect(screen.queryByText(/preview unavailable/i)).toBeNull();
  });

  it('bypasses cached placeholder images and handles failed portraits', () => {
    const { rerender } = render(<Portrait src="/api/public/media/seed/placeholders/placeholder-team-ceo.svg" alt="Profile" />);
    expect(screen.getByRole('img')).toHaveAttribute('src', '/person.svg');
    rerender(<Portrait src="/user.jpg" alt="Profile" />);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByRole('img')).toHaveAttribute('src', '/person.svg');
  });

  it('blurs a copy of a portrait, clearing it for the next matching cover', () => {
    const { container, rerender } = render(<FramedImage src="/portrait.png" alt="Test" />);
    const load = (naturalWidth: number, naturalHeight: number) => {
      const image = screen.getByRole('img');
      Object.defineProperties(image, { naturalWidth: { value: naturalWidth }, naturalHeight: { value: naturalHeight } });
      fireEvent.load(image);
    };
    load(300, 600);
    expect(container.querySelector('.media-backdrop')).toHaveAttribute('src', '/portrait.png');
    expect(screen.getByRole('img')).toHaveStyle({ objectFit: 'contain' });
    rerender(<FramedImage src="/wide.png" alt="Wide" />);
    load(1600, 900);
    expect(container.querySelector('.media-backdrop')).toBeNull();
    expect(screen.getByRole('img')).toHaveStyle({ objectFit: 'cover' });
  });

  it('requires the appropriate field when switching project type', () => {
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
    client.setQueryData(['portfolio-categories'], []);
    function Editor() {
      const [value, setValue] = React.useState<Record<string, any>>({ projectType: 'PRODUCT' });
      return <PortfolioFields value={value} onChange={setValue} media={[]} />;
    }
    render(<QueryClientProvider client={client}><Editor /></QueryClientProvider>);
    expect(screen.getByLabelText(/Product image/)).toBeRequired();
    expect(screen.queryByRole('textbox')).toBeNull();
    fireEvent.click(screen.getByLabelText('Website'));
    expect(screen.getByLabelText(/Website address/)).toBeRequired();
    expect(screen.queryByLabelText(/Backup cover|Product image|screenshot/i)).toBeNull();
    expect(screen.queryByRole('button', {name:/Upload/})).toBeNull();
    fireEvent.click(screen.getByLabelText('Product'));
    expect(screen.getByLabelText(/Product image/)).toBeRequired();
  });
});

it('keeps labels, phone keyboard hints and validation on the contact form', async () => {
  render(<ContactFormBox />);
  expect(screen.getByLabelText('Phone')).toHaveAttribute('type', 'tel');
  expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
  fireEvent.click(screen.getByRole('button', { name: /Send Message/ }));
  expect(await screen.findByText('Please enter your name')).toBeInTheDocument();
  expect(screen.getByLabelText('Full name')).toHaveAttribute('aria-invalid', 'true');
});
