import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../api/client';
import { SiteBundle } from '../types/site';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PageBanner } from '../components/PageBanner';
import { RippleButton } from '../components/RippleButton';
import { ParticlesBackground } from '../components/ParticlesBackground';
import { BlogImage, blogPostHref } from '../components/BlogImage';

export const BlogPage: React.FC<{ bundle: SiteBundle; withSidebar?: boolean }> = ({ bundle, withSidebar = false }) => {
  const [search, setSearch] = useState('');
  const posts = bundle.blogPosts.filter((p) =>
    !search.trim() ? true : p.title.toLowerCase().includes(search.toLowerCase()) || p.excerpt.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Navbar bundle={bundle} />
      <PageBanner title="Blog & Updates" breadcrumb="Blog" />
      <section className="section-padding animated-surface blog-animated-section">
        <ParticlesBackground id="tsparticles-blog-list" />
        <div className="container">
          <div className="row g-4">
            <div className={withSidebar ? 'col-lg-8' : 'col-12'}>
              <div className="row">
                {posts.map((post) => (
                  <div key={post.id} className={withSidebar ? 'col-md-6 mb-4' : 'col-lg-4 col-md-6 mb-4'}>
                    <div className="single-blog-item">
                      <BlogImage
                        imageUrl={post.coverMediaUrl || '/api/public/media/seed/placeholders/placeholder-blog-1.svg'}
                        alt={post.title}
                        href={blogPostHref(post.slug)}
                      />
                      <div className="blog-content">
                        <div className="small text-muted mb-2">{post.authorName}</div>
                        <h3 className="h5"><Link to={blogPostHref(post.slug)}>{post.title}</Link></h3>
                        <p>{post.excerpt}</p>
                        <Link to={blogPostHref(post.slug)} className="fw-bold text-danger">Read More →</Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {withSidebar && (
              <div className="col-lg-4">
                <div className="p-4 bg-grey rounded mb-4">
                  <h3 className="h5 mb-3">Search Articles</h3>
                  <input aria-label="Search articles"
                    type="search"
                    className="form-control"
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="p-4 bg-grey rounded">
                  <h3 className="h5 mb-3">Categories</h3>
                  <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                    {bundle.blogCategories.map((c) => (
                      <li key={c.id} className="bg-white p-2 rounded">{c.name}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      <Footer bundle={bundle} />
    </>
  );
};

export const BlogDetailPage: React.FC<{ bundle: SiteBundle }> = ({ bundle }) => {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading } = useQuery({
    queryKey: ['post', slug],
    queryFn: () => publicApi.getPost(slug || ''),
    enabled: !!slug,
  });

  const [commentForm, setCommentForm] = useState({ authorName: '', authorEmail: '', website: '', commentText: '', hpField: '' });
  const [commentStatus, setCommentStatus] = useState<string | null>(null);
  const comments = Array.isArray(post?.comments) ? post.comments : [];

  useEffect(() => {
    if (!post || window.location.hash !== '#blog-article') return;
    const timer = window.setTimeout(() => {
      const target = document.getElementById('blog-article');
      if (!target) return;
      const top = target.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: Math.max(0, top), left: 0, behavior: 'auto' });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [post]);

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug) return;
    try {
      const res = await publicApi.submitComment(slug, commentForm);
      setCommentStatus(res.message);
      setCommentForm({ authorName: '', authorEmail: '', website: '', commentText: '', hpField: '' });
    } catch {
      setCommentStatus('We could not post your comment. Your text is still here. Please try again.');
    }
  };

  return (
    <>
      <Navbar bundle={bundle} />
      <PageBanner title={post?.title || 'Article'} breadcrumb="Blog Details" />
      <section id="blog-article" className="section-padding animated-surface blog-animated-section blog-detail-section">
        <ParticlesBackground id="tsparticles-blog-article" />
        <div className="container">
          {isLoading && <div className="text-center py-5">Loading article...</div>}
          {post && (
            <div className="row justify-content-center">
              <div className="col-lg-9">
                <article className="blog-detail-card">
                  <BlogImage
                    imageUrl={post.coverMediaUrl || '/api/public/media/seed/placeholders/placeholder-blog-1.svg'}
                    alt={post.title}
                    href={blogPostHref(post.slug)}
                  />
                  <div className="blog-detail-content">
                    <div className="blog-post-meta">By {post.authorName}{post.publishedAt ? ` • ${new Date(post.publishedAt).toLocaleDateString()}` : ''}</div>
                    <h2 className="mb-3">{post.title}</h2>
                    <div className="blog-article-content" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
                  </div>
                </article>

                <section className="blog-comments" aria-labelledby="blog-comments-title">
                  <div className="blog-comments-heading">
                    <div>
                      <span className="blog-comments-kicker">Community</span>
                      <h3 id="blog-comments-title" className="h4 mb-0">Comments</h3>
                    </div>
                    <span className="blog-comments-count">{comments.length} {comments.length === 1 ? 'comment' : 'comments'}</span>
                  </div>
                  {comments.length > 0 ? (
                    <div className="blog-comments-list">
                      {comments.map((comment: { id: number; authorName: string; commentText: string; createdAt?: string }) => (
                        <article className="blog-comment" key={comment.id}>
                          <div className="blog-comment-avatar" aria-hidden="true">{comment.authorName?.charAt(0).toUpperCase() || '?'}</div>
                          <div className="blog-comment-body">
                            <div className="blog-comment-meta">
                              <strong>{comment.authorName}</strong>
                              {comment.createdAt && <time dateTime={comment.createdAt}>{new Date(comment.createdAt).toLocaleDateString()}</time>}
                            </div>
                            <p>{comment.commentText}</p>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="blog-comments-empty">No comments yet. Be the first to share your thoughts.</p>
                  )}
                </section>

                <section className="blog-comment-form" aria-labelledby="blog-reply-title">
                  <span className="blog-comments-kicker">Join the conversation</span>
                  <h3 id="blog-reply-title" className="h4 mb-2">Leave a Reply</h3>
                  <p className="blog-form-note">Your comment will be reviewed before it appears publicly.</p>
                  <form onSubmit={submitComment} className="row g-3">
                    <input type="text" value={commentForm.hpField} onChange={(e) => setCommentForm({ ...commentForm, hpField: e.target.value })} style={{ display: 'none' }} />
                    <div className="col-md-6">
                      <label className="form-label d-md-none" htmlFor="comment-name">Your name</label>
                      <input required aria-label="Your name" className="form-control" id="comment-name" autoComplete="name" placeholder="Name" value={commentForm.authorName} onChange={(e) => setCommentForm({ ...commentForm, authorName: e.target.value })} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label d-md-none" htmlFor="comment-email">Email address</label>
                      <input required aria-label="Email address" type="email" className="form-control" id="comment-email" autoComplete="email" placeholder="Email" value={commentForm.authorEmail} onChange={(e) => setCommentForm({ ...commentForm, authorEmail: e.target.value })} />
                    </div>
                    <div className="col-12">
                      <label className="form-label d-md-none" htmlFor="comment-body">Your comment</label>
                      <textarea required aria-label="Your comment" rows={4} className="form-control" id="comment-body" placeholder="Comment" value={commentForm.commentText} onChange={(e) => setCommentForm({ ...commentForm, commentText: e.target.value })} />
                    </div>
                    {commentStatus && <div className="col-12"><div role="status" className="alert alert-info mb-0">{commentStatus}</div></div>}
                    <div className="col-12"><RippleButton type="submit">Post Comment</RippleButton></div>
                  </form>
                </section>
              </div>
            </div>
          )}
        </div>
      </section>
      <Footer bundle={bundle} />
    </>
  );
};
