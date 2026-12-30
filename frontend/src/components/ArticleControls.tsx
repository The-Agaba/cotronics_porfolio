import React, { createContext, useContext } from 'react';
import type { BlogPost } from '../types/site';

export const ArticleActions = createContext<((post:BlogPost)=>void) | null>(null);

export function ArticleControls({post}:{post: BlogPost}) {
  const remove = useContext(ArticleActions);
  if (!remove) return null;
  return <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between mb-2">
    {post.status==='DRAFT'
      ? <span className="badge text-bg-warning"><i className="bi bi-pencil me-1"/>Draft</span>
      : <span className="small text-success fw-bold">Published</span>}
    <button className="btn btn-sm btn-outline-danger" aria-label={'Delete '+post.title} onClick={()=>remove(post)}>
      <i className="bi bi-trash me-1"/>Delete
    </button>
  </div>;
}
