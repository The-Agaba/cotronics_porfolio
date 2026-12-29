-- V1: Initial normalized schema for CO-TRONICS TECHNOLOGY CMS & Public Site

CREATE TABLE media_assets (
    id BIGSERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    storage_path VARCHAR(500) NOT NULL,
    public_url VARCHAR(500) NOT NULL,
    mime_type VARCHAR(120) NOT NULL,
    size_bytes BIGINT NOT NULL DEFAULT 0,
    alt_text VARCHAR(255) DEFAULT '',
    width INTEGER,
    height INTEGER,
    is_placeholder BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE company_profile (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    short_name VARCHAR(100) NOT NULL,
    tagline VARCHAR(500) NOT NULL,
    overview TEXT NOT NULL,
    vision TEXT NOT NULL,
    mission TEXT NOT NULL,
    objectives_json TEXT NOT NULL DEFAULT '[]',
    history TEXT NOT NULL,
    core_philosophy TEXT NOT NULL,
    founding_year INTEGER,
    registration_number VARCHAR(120),
    experience_years INTEGER NOT NULL DEFAULT 5,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE branding_settings (
    id BIGSERIAL PRIMARY KEY,
    logo_light_id BIGINT REFERENCES media_assets(id),
    logo_dark_id BIGINT REFERENCES media_assets(id),
    favicon_id BIGINT REFERENCES media_assets(id),
    primary_color VARCHAR(32) NOT NULL DEFAULT '#AB1F23',
    secondary_color VARCHAR(32) NOT NULL DEFAULT '#041F3E',
    accent_color VARCHAR(32) NOT NULL DEFAULT '#F7921C',
    hero_gradient VARCHAR(255) NOT NULL DEFAULT 'linear-gradient(135deg, #021124 0%, #041F3E 55%, #6E1318 100%)',
    text_heading_color VARCHAR(32) NOT NULL DEFAULT '#041F3E',
    text_body_color VARCHAR(32) NOT NULL DEFAULT '#4A5568',
    bg_light_color VARCHAR(32) NOT NULL DEFAULT '#F1F2F2',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE contact_info (
    id BIGSERIAL PRIMARY KEY,
    phone VARCHAR(80) NOT NULL,
    email VARCHAR(160) NOT NULL,
    website VARCHAR(200),
    address VARCHAR(300) NOT NULL,
    city VARCHAR(120) NOT NULL,
    country VARCHAR(120) NOT NULL,
    map_embed_url TEXT,
    opening_hours VARCHAR(200),
    whatsapp_number VARCHAR(80),
    branches_json TEXT NOT NULL DEFAULT '[]',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE social_links (
    id BIGSERIAL PRIMARY KEY,
    platform VARCHAR(80) NOT NULL,
    url VARCHAR(500) NOT NULL,
    icon_class VARCHAR(80) NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE navigation_items (
    id BIGSERIAL PRIMARY KEY,
    label VARCHAR(120) NOT NULL,
    url VARCHAR(300) NOT NULL,
    parent_id BIGINT REFERENCES navigation_items(id) ON DELETE CASCADE,
    location VARCHAR(40) NOT NULL, -- HEADER, FOOTER_SERVICES, FOOTER_USEFUL
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    is_cta BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE page_sections (
    id BIGSERIAL PRIMARY KEY,
    page_slug VARCHAR(100) NOT NULL,
    section_key VARCHAR(100) NOT NULL,
    eyebrow VARCHAR(160),
    title VARCHAR(255),
    subtitle TEXT,
    description TEXT,
    content_json TEXT NOT NULL DEFAULT '{}',
    media_id BIGINT REFERENCES media_assets(id),
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(page_slug, section_key)
);

CREATE TABLE hero_slides (
    id BIGSERIAL PRIMARY KEY,
    variant VARCHAR(40) NOT NULL DEFAULT 'HOME_1',
    eyebrow VARCHAR(160),
    heading VARCHAR(255) NOT NULL,
    subheading TEXT NOT NULL,
    cta_primary_text VARCHAR(80),
    cta_primary_url VARCHAR(255),
    cta_secondary_text VARCHAR(80),
    cta_secondary_url VARCHAR(255),
    video_url VARCHAR(500),
    media_id BIGINT REFERENCES media_assets(id),
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE services (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(160) NOT NULL UNIQUE,
    short_description TEXT NOT NULL,
    full_description TEXT NOT NULL,
    icon_class VARCHAR(100) NOT NULL DEFAULT 'bi-cpu',
    features_json TEXT NOT NULL DEFAULT '[]',
    media_id BIGINT REFERENCES media_assets(id),
    sort_order INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL DEFAULT 'PUBLISHED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE portfolio_categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE portfolio_items (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(160) NOT NULL UNIQUE,
    category_id BIGINT REFERENCES portfolio_categories(id),
    client_name VARCHAR(160),
    completed_date VARCHAR(60),
    summary TEXT NOT NULL,
    full_description TEXT NOT NULL,
    live_url VARCHAR(500),
    media_id BIGINT REFERENCES media_assets(id),
    gallery_json TEXT NOT NULL DEFAULT '[]',
    sort_order INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL DEFAULT 'PUBLISHED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE pricing_plans (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    price_amount DECIMAL(14,2) NOT NULL,
    currency VARCHAR(16) NOT NULL DEFAULT 'TZS',
    billing_period VARCHAR(60) NOT NULL DEFAULT '/project',
    description TEXT,
    features_json TEXT NOT NULL DEFAULT '[]',
    is_highlighted BOOLEAN NOT NULL DEFAULT FALSE,
    cta_text VARCHAR(80) NOT NULL DEFAULT 'Get Started',
    cta_url VARCHAR(255) NOT NULL DEFAULT '/contact',
    sort_order INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL DEFAULT 'PUBLISHED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE team_members (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    role VARCHAR(160) NOT NULL,
    bio TEXT,
    photo_id BIGINT REFERENCES media_assets(id),
    social_json TEXT NOT NULL DEFAULT '{}',
    sort_order INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL DEFAULT 'PUBLISHED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE testimonials (
    id BIGSERIAL PRIMARY KEY,
    author_name VARCHAR(160) NOT NULL,
    role VARCHAR(160),
    company VARCHAR(160),
    quote TEXT NOT NULL,
    rating INTEGER NOT NULL DEFAULT 5,
    photo_id BIGINT REFERENCES media_assets(id),
    is_approved BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE partners (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    website_url VARCHAR(300),
    logo_id BIGINT REFERENCES media_assets(id),
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE statistics (
    id BIGSERIAL PRIMARY KEY,
    label VARCHAR(160) NOT NULL,
    stat_value INTEGER NOT NULL,
    prefix VARCHAR(16) DEFAULT '',
    suffix VARCHAR(16) DEFAULT '+',
    icon_class VARCHAR(80) DEFAULT 'bi-award',
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE faqs (
    id BIGSERIAL PRIMARY KEY,
    question VARCHAR(500) NOT NULL,
    answer TEXT NOT NULL,
    category VARCHAR(120) DEFAULT 'General',
    sort_order INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(32) NOT NULL DEFAULT 'PUBLISHED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE blog_categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE blog_posts (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(180) NOT NULL UNIQUE,
    category_id BIGINT REFERENCES blog_categories(id),
    author_name VARCHAR(160) NOT NULL DEFAULT 'CO-TRONICS Team',
    excerpt TEXT NOT NULL,
    content_html TEXT NOT NULL,
    tags_json TEXT NOT NULL DEFAULT '[]',
    cover_media_id BIGINT REFERENCES media_assets(id),
    published_at TIMESTAMPTZ,
    status VARCHAR(32) NOT NULL DEFAULT 'PUBLISHED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE blog_comments (
    id BIGSERIAL PRIMARY KEY,
    post_id BIGINT NOT NULL REFERENCES blog_posts(id) ON DELETE CASCADE,
    author_name VARCHAR(160) NOT NULL,
    author_email VARCHAR(160) NOT NULL,
    website VARCHAR(255),
    comment_text TEXT NOT NULL,
    is_approved BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE careers (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    department VARCHAR(120),
    location VARCHAR(120) DEFAULT 'Dodoma, Tanzania',
    employment_type VARCHAR(60) DEFAULT 'Full-time',
    description TEXT NOT NULL,
    requirements_json TEXT NOT NULL DEFAULT '[]',
    deadline DATE,
    status VARCHAR(32) NOT NULL DEFAULT 'PUBLISHED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE events (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    event_date TIMESTAMPTZ,
    venue VARCHAR(255),
    description TEXT NOT NULL,
    media_id BIGINT REFERENCES media_assets(id),
    status VARCHAR(32) NOT NULL DEFAULT 'PUBLISHED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE TABLE inquiries (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    email VARCHAR(160) NOT NULL,
    phone VARCHAR(80) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    source_page VARCHAR(120) DEFAULT 'contact',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    reply_status VARCHAR(40) NOT NULL DEFAULT 'NEW',
    admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE newsletter_subscribers (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(160) NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    unsubscribed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE seo_metadata (
    id BIGSERIAL PRIMARY KEY,
    page_slug VARCHAR(120) NOT NULL UNIQUE,
    meta_title VARCHAR(200) NOT NULL,
    meta_description VARCHAR(500),
    og_image_id BIGINT REFERENCES media_assets(id),
    robots VARCHAR(80) NOT NULL DEFAULT 'index, follow',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE legal_documents (
    id BIGSERIAL PRIMARY KEY,
    doc_type VARCHAR(60) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    content_html TEXT NOT NULL,
    copyright_text VARCHAR(300),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE site_settings (
    id BIGSERIAL PRIMARY KEY,
    setting_key VARCHAR(120) NOT NULL UNIQUE,
    setting_value TEXT,
    is_secret BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE admin_users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(160) NOT NULL UNIQUE,
    full_name VARCHAR(160) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(40) NOT NULL DEFAULT 'EDITOR', -- SUPER_ADMIN, EDITOR, VIEWER
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    actor_email VARCHAR(160) NOT NULL,
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id VARCHAR(100),
    details_json TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_services_status ON services(status, sort_order) WHERE deleted_at IS NULL;
CREATE INDEX idx_portfolio_status ON portfolio_items(status, sort_order) WHERE deleted_at IS NULL;
CREATE INDEX idx_blog_posts_status ON blog_posts(status, published_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX idx_inquiries_read ON inquiries(is_read, created_at DESC);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);
