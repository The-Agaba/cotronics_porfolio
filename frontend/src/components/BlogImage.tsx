import React from 'react';
import { Link } from 'react-router-dom';
import { FramedImage } from './FramedImage';

export const blogPostHref = (slug: string) => `/blog/${slug}#blog-article`;

export const BlogImage: React.FC<{ imageUrl: string; alt: string; href: string; detail?: boolean }> = ({ imageUrl, alt, href, detail }) => (
  <Link to={href} className="blog-image-link" aria-label={`Read ${alt}`}>
    <FramedImage src={imageUrl} alt={alt} detail={detail} />
  </Link>
);
