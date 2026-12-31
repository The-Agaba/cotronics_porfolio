import { Logs } from './IssueList';
import { Account } from './Account';
import { AdminLaunchPage } from './AdminLaunchPage';
import { AdminFaqPage } from './AdminFaqPage';
import { AdminPricingNote } from './AdminPricingNote';
import { AdminNewsletterPage } from './AdminNewsletterPage';
import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLoginPage } from './AdminLoginPage';
import { AdminLayout, AdminRoleGate } from './AdminLayout';
import { AdminDashboardPage } from './AdminDashboardPage';
import { AdminCompanyBrandingPage } from './AdminCompanyBrandingPage';
import { AdminContactSocialPage } from './AdminContactSocialPage';
import { AdminNavigationSectionsPage } from './AdminNavigationSectionsPage';
import { AdminGenericCrudPage } from './AdminContentModules';
import { AdminInboxPage } from './AdminInboxPage';
import { AdminMediaPage } from './AdminMediaPage';
import { AdminSettingsUsersPage } from './AdminSettingsUsersPage';

export default function AdminRoutes() {
  return (
    <Routes>
      <Route path="login" element={<AdminLoginPage />} />
      <Route path="/" element={<AdminLayout />}>
        <Route index element={<Navigate to="/workspace/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="account" element={<Account />} />
        <Route path="logs" element={<AdminRoleGate roles={['SUPER_ADMIN']}><Logs /></AdminRoleGate>} />
        <Route path="company" element={<AdminRoleGate roles={['SUPER_ADMIN']}><AdminCompanyBrandingPage /></AdminRoleGate>} />
        <Route path="contact" element={<AdminRoleGate roles={['SUPER_ADMIN']}><AdminContactSocialPage /></AdminRoleGate>} />
        <Route path="navigation" element={<AdminRoleGate roles={['SUPER_ADMIN']}><AdminNavigationSectionsPage /></AdminRoleGate>} />
        <Route
          path="services"
          element={
            <AdminGenericCrudPage
              title="Services"
              endpoint="/api/admin/content/services"
              defaultItem={{ status: 'PUBLISHED', sortOrder: 1, iconClass: 'bi-cpu', featuresJson: '[]' }}
              fields={[
                { key: 'title', label: 'Title' },
                { key: 'iconClass', label: 'Service icon', type: 'icon' },
                { key: 'sortOrder', label: 'Order', type: 'number' },
                { key: 'status', label: 'Status', type: 'select', options: ['PUBLISHED', 'DRAFT'] },
                { key: 'shortDescription', label: 'Short Description', type: 'textarea' },
                { key: 'fullDescription', label: 'Full description', type: 'textarea' },
                { key: 'mediaId', label: 'Cover Image', type: 'media' },
              ]}
            />
          }
        />
        <Route
          path="portfolio"
          element={
            <AdminGenericCrudPage
              title="Portfolio & Products"
              endpoint="/api/admin/content/portfolio"
              defaultItem={{ status: 'PUBLISHED', sortOrder: 100, projectType: 'PRODUCT' }}
              fields={[
                { key: 'title', label: 'Project title', required: true },
                { key: 'clientName', label: 'Client or product name' },
                { key: 'status', label: 'Status', type: 'select', options: ['PUBLISHED', 'DRAFT'] },
                { key: 'sortOrder', label: 'Homepage order (first six published projects appear, lowest number first)', type: 'number', required: true },
                { key: 'completedDate', label: 'Completion date (optional)', type: 'date' },
                { key: 'summary', label: 'Short description', type: 'textarea', required: true },
                { key: 'fullDescription', label: 'Full description', type: 'textarea' },
              ]}
            />
          }
        />
        <Route
          path="pricing"
          element={
            <AdminRoleGate roles={['SUPER_ADMIN','EDITOR']}>
              <AdminGenericCrudPage
                title="Pricing Plans (TZS)"
                endpoint="/api/admin/content/pricing"
                defaultItem={{ currency: 'TZS', billingPeriod: '/project', status: 'PUBLISHED', ctaText: 'Get Started', ctaUrl: '/contact', featuresJson: '[]' }}
                fields={[
                  { key: 'name', label: 'Plan Name' },
                  { key: 'priceAmount', label: 'Price Amount', type: 'number' },
                  { key: 'currency', label: 'Currency' },
                  { key: 'billingPeriod', label: 'Billing Period' },
                  { key: 'description', label: 'Description', type: 'textarea' },
                ]}
              >
                <AdminPricingNote />
              </AdminGenericCrudPage>
            </AdminRoleGate>
          }
        />
        <Route
          path="team"
          element={
            <AdminGenericCrudPage
              title="Team Members"
              endpoint="/api/admin/content/team"
              defaultItem={{ status: 'PUBLISHED', sortOrder: 1, socialJson: '{"whatsapp":""}' }}
              fields={[
                { key: 'name', label: 'Full Name' },
                { key: 'role', label: 'Role' },
                { key: 'bio', label: 'Bio', type: 'textarea' },
                { key: 'photoId', label: 'Profile Photo', type: 'media' },
                { key: 'socialJson', label: 'Social Profiles', type: 'social' },
              ]}
            />
          }
        />
        <Route path="partners" element={
          <AdminRoleGate roles={['SUPER_ADMIN','EDITOR']}>
            <AdminGenericCrudPage
              title="Partners"
              endpoint="/api/admin/content/partners"
              paginated={false}
              defaultItem={{ visible: true, sortOrder: 4 }}
              fields={[
                { key: 'name', label: 'Partner name', required: true },
                { key: 'websiteUrl', label: 'Website or social link', type: 'url', required: true },
                { key: 'logoId', label: 'Partner logo', type: 'media', required: true },
                { key: 'sortOrder', label: 'Display order', type: 'number', required: true },
                { key: 'visible', label: 'Visible on website', type: 'select', options: ['true','false'] },
              ]}
            />
          </AdminRoleGate>
        } />
        <Route
          path="testimonials"
          element={
            <AdminGenericCrudPage
              title="Client Testimonials"
              endpoint="/api/admin/content/testimonials"
              defaultItem={{ rating: 5, approved: true, sortOrder: 1 }}
              fields={[
                { key: 'authorName', label: 'Client Name' },
                { key: 'role', label: 'Role / Title' },
                { key: 'company', label: 'Company / Institution' },
                { key: 'quote', label: 'Feedback', type: 'textarea' },
                { key: 'rating', label: 'Rating', type: 'number' },
                { key: 'photoId', label: 'Client Photo (required)', type: 'media', required: true },
                { key: 'approved', label: 'Visible on website', type: 'select', options: ['true', 'false'] },
                { key: 'sortOrder', label: 'Display Order', type: 'number' },
              ]}
            />
          }
        />
        <Route
          path="blog"
          element={
            <AdminGenericCrudPage
              title="Blog Posts"
              endpoint="/api/admin/content/blog"
              defaultItem={{ status: 'DRAFT', authorName: 'CO-TRONICS Team', tagsJson: '[]' }}
              fields={[
                { key: 'title', label: 'Title', required: true },
                { key: 'authorName', label: 'Author' },
                { key: 'publishedAt', label: 'Publication date and time (leave empty for now)', type:'datetime-local' },
                { key: 'status', label: 'Status', type: 'select', options: ['PUBLISHED', 'DRAFT'] },
                { key: 'excerpt', label: 'Summary for the website and newsletter', type: 'textarea' },
                { key: 'contentHtml', label: 'Article text (basic formatting optional)', type: 'textarea' },
                { key: 'coverMediaId', label: 'Blog Cover Image', type: 'media' },
              ]}
            />
          }
        />
        <Route path="launch" element={<AdminRoleGate roles={['SUPER_ADMIN','EDITOR']}><AdminLaunchPage /></AdminRoleGate>} />
        <Route path="faqs" element={<AdminRoleGate roles={['SUPER_ADMIN','EDITOR']}><AdminFaqPage /></AdminRoleGate>} />
        <Route path="inbox" element={<AdminInboxPage />} />
        <Route path="newsletter" element={<AdminRoleGate roles={['SUPER_ADMIN','EDITOR']}><AdminNewsletterPage /></AdminRoleGate>} />
        <Route path="media" element={<AdminMediaPage />} />
        <Route path="settings" element={<AdminRoleGate roles={['SUPER_ADMIN']}><AdminSettingsUsersPage /></AdminRoleGate>} />
      </Route>
      <Route path="*" element={<Navigate to="/workspace/dashboard" replace />} />
    </Routes>
  );
}
