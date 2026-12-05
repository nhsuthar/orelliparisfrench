'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  CheckCircle,
  XCircle,
  Globe,
  Eye,
  X,
  Code,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { HelpCircle } from 'lucide-react';
import { StoreBlogPost, StoreCmsPage, StoreFaq } from '@/lib/types';
import MediaUploader from '@/components/admin/MediaUploader';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';

export default function AdminCmsPage() {
  const [pages, setPages] = useState<StoreCmsPage[]>([]);
  const [blogs, setBlogs] = useState<StoreBlogPost[]>([]);
  const [faqs, setFaqs] = useState<StoreFaq[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPage, setEditingPage] = useState<Partial<StoreCmsPage> | null>(null);
  const [editingBlog, setEditingBlog] = useState<Partial<StoreBlogPost> | null>(null);
  const [isNewBlog, setIsNewBlog] = useState(false);
  const [editingFaq, setEditingFaq] = useState<Partial<StoreFaq> | null>(null);
  const [isNewFaq, setIsNewFaq] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewTab, setPreviewTab] = useState<'editor' | 'preview'>('editor');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [uploadedImgUrl, setUploadedImgUrl] = useState('');
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    document.title = 'CMS Content & Page Builder | ORELLI PARIS Maison Admin';
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      setLoading(true);
      const [cmsRes, blogsRes, faqsRes] = await Promise.all([
        fetch('/api/admin/cms', { cache: 'no-store' }),
        fetch('/api/admin/blogs', { cache: 'no-store' }),
        fetch('/api/admin/faqs', { cache: 'no-store' }),
      ]);
      const cmsData = await cmsRes.json();
      const blogsData = await blogsRes.json();
      const faqsData = await faqsRes.json();
      if (cmsRes.ok && cmsData.success) {
        setPages(cmsData.pages);
      } else {
        setFeedback({ type: 'error', message: cmsData.error || 'Failed to load CMS pages from database.' });
      }
      if (blogsRes.ok && blogsData.success && Array.isArray(blogsData.posts)) {
        setBlogs(blogsData.posts);
      }
      if (faqsRes.ok && faqsData.success && Array.isArray(faqsData.faqs)) {
        setFaqs(faqsData.faqs);
      }
    } catch (err: any) {
      console.error('Error fetching CMS pages:', err);
      setFeedback({ type: 'error', message: err?.message || 'Network error while loading CMS pages.' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddBlog = () => {
    setIsNewBlog(true);
    setEditingBlog({
      title: '',
      slug: '',
      category: 'Skincare Science',
      readTime: '5 min read',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      coverImageUrl: '/assets/blog-retinol-vs-antiageing.png',
      excerpt: '',
      contentHtml: '<h2>Article Section</h2><p>Clinical notes and formulation details...</p>',
      isPublished: true,
    });
  };

  const handleSaveBlog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBlog?.title) return;
    setConfirmConfig({
      title: isNewBlog ? 'Publish Journal Article' : 'Save Journal Changes',
      message: isNewBlog
        ? `Confirm publishing "${editingBlog.title}" to The Orelli Journal?`
        : `Confirm saving edits to "${editingBlog.title}"?`,
      confirmLabel: isNewBlog ? 'Create Article' : 'Save Article',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/blogs', {
            method: isNewBlog ? 'POST' : 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(editingBlog),
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save blog.');
          setFeedback({ type: 'success', message: `Article "${data.post.title}" saved cleanly.` });
          setEditingBlog(null);
          fetchPages();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error saving blog article.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleDeleteBlog = (id: string, title: string) => {
    setConfirmConfig({
      title: 'Delete Journal Article',
      message: `Permanently delete "${title}"?`,
      confirmLabel: 'Delete Article',
      tone: 'danger',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch(`/api/admin/blogs?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Delete failed.');
          setFeedback({ type: 'success', message: `Article "${title}" removed.` });
          fetchPages();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error deleting blog.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleOpenAddFaq = () => {
    setIsNewFaq(true);
    setEditingFaq({
      category: 'formulas',
      question: '',
      answer: '',
      sortOrder: faqs.length + 1,
    });
  };

  const handleSaveFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq?.question || !editingFaq?.answer) return;
    setConfirmConfig({
      title: isNewFaq ? 'Create FAQ Entry' : 'Save FAQ Changes',
      message: isNewFaq
        ? `Add "${editingFaq.question}" to MySQL FAQs?`
        : `Save updates to this FAQ entry?`,
      confirmLabel: isNewFaq ? 'Add FAQ' : 'Save FAQ',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/faqs', {
            method: isNewFaq ? 'POST' : 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(editingFaq),
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save FAQ.');
          setFeedback({ type: 'success', message: 'FAQ entry saved to MySQL cleanly.' });
          setEditingFaq(null);
          fetchPages();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error saving FAQ.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleDeleteFaq = (id: string, question: string) => {
    setConfirmConfig({
      title: 'Delete FAQ',
      message: `Remove "${question}"?`,
      confirmLabel: 'Delete FAQ',
      tone: 'danger',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch(`/api/admin/faqs?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Delete failed.');
          setFeedback({ type: 'success', message: 'FAQ deleted.' });
          fetchPages();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error deleting FAQ.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleOpenAdd = () => {
    setIsNew(true);
    setPreviewTab('editor');
    setEditingPage({
      title: '',
      slug: '',
      metaTitle: '',
      metaDescription: '',
      contentHtml: '<h3>New Atelier Page</h3><p>Enter your luxury content description here...</p>',
      isPublished: true,
    });
  };

  const handleOpenEdit = (p: StoreCmsPage) => {
    setIsNew(false);
    setPreviewTab('editor');
    setEditingPage({ ...p });
  };

  const performSavePage = async () => {
    if (!editingPage?.title) return;

    setSaving(true);
    setConfirmBusy(true);
    setFeedback(null);

    try {
      const method = isNew ? 'POST' : 'PUT';
      const res = await fetch('/api/admin/cms', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingPage),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save page.');
      }

      setFeedback({ type: 'success', message: `Page "${data.page.title}" saved successfully.` });
      setEditingPage(null);
      setConfirmConfig(null);
      fetchPages();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error saving page.' });
      setConfirmConfig(null);
    } finally {
      setSaving(false);
      setConfirmBusy(false);
    }
  };

  const handleSavePage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage?.title) return;
    setConfirmConfig({
      title: isNew ? 'Create CMS Page' : 'Save CMS Page Changes',
      message: isNew
        ? `Confirm creating CMS page "${editingPage.title}"?`
        : `Confirm saving changes to "${editingPage.title}"?`,
      confirmLabel: isNew ? 'Create Page' : 'Save Changes',
      onConfirm: performSavePage,
    });
  };

  const handleDelete = (id: string, title: string) => {
    setConfirmConfig({
      title: 'Delete CMS Page',
      message: `Are you sure you want to delete page "${title}"?`,
      confirmLabel: 'Delete Page',
      tone: 'danger',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch(`/api/admin/cms?id=${encodeURIComponent(id)}`, {
            method: 'DELETE',
          });
          const data = await res.json();
          if (res.ok && data.success) {
            setFeedback({ type: 'success', message: `Page "${title}" removed successfully.` });
            fetchPages();
          } else {
            setFeedback({ type: 'error', message: data.error || 'Failed to delete page.' });
          }
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error deleting page.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleTogglePublish = (p: StoreCmsPage) => {
    const nextPublished = !p.isPublished;
    setConfirmConfig({
      title: 'Update Page Publication Status',
      message: `Confirm setting "${p.title}" to ${nextPublished ? 'Published' : 'Draft'}?`,
      confirmLabel: nextPublished ? 'Publish Page' : 'Move to Draft',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const updated = { ...p, isPublished: nextPublished };
          const res = await fetch('/api/admin/cms', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updated),
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            throw new Error(data.error || 'Failed to update page visibility.');
          }
          setFeedback({
            type: 'success',
            message: `Page "${p.title}" is now ${nextPublished ? 'Published' : 'Draft'}.`,
          });
          fetchPages();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error toggling publish status.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B8976C] mb-1">
            <FileText className="w-4 h-4" />
            <span>Maison Editorial &amp; Institutional CMS</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#000731]">
            Content Management &amp; Page Builder
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            Create institutional brand pages, update policy codexes, and manage scientific formulation dossiers.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2.5 text-xs uppercase font-bold tracking-wider rounded-sm transition-all flex items-center gap-2 shadow-md w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Create New CMS Page</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded text-xs flex items-center justify-between gap-2 shadow-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-700">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Core Pages Table */}
      <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
          <h2 className="font-serif text-xl font-bold text-[#000731] flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#B8976C]" />
            <span>Brand Institutional &amp; Legal Pages</span>
          </h2>
          <span className="text-xs text-[#8E909A] font-semibold">{pages.length} Pages Configured</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#000731]/10 text-[#8E909A] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 font-semibold">Page Title &amp; Slug</th>
                <th className="py-3 px-4 font-semibold">SEO Meta Title</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Last Updated</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000731]/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#8E909A]">
                    Loading CMS pages...
                  </td>
                </tr>
              ) : (
                pages.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#000731]">{p.title}</div>
                      <div className="font-mono text-[0.7rem] text-[#8E909A]">/{p.slug}</div>
                    </td>
                    <td className="py-3.5 px-4 text-[#5A5D6B] max-w-xs truncate">
                      {p.metaTitle || p.title}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleTogglePublish(p)}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[0.65rem] font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                          p.isPublished
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            p.isPublished ? 'bg-emerald-600' : 'bg-gray-400'
                          }`}
                        />
                        <span>{p.isPublished ? 'Published' : 'Draft'}</span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-[#8E909A] text-[0.7rem]">
                      {p.updatedAt ? new Date(p.updatedAt).toLocaleDateString('en-GB') : 'â€”'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/${p.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="View live page on boutique"
                          className="p-1.5 text-[#000731] hover:text-[#B8976C] hover:bg-gray-100 rounded"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          onClick={() => handleOpenEdit(p)}
                          title="Edit page content"
                          className="p-1.5 text-[#000731] hover:text-[#B8976C] hover:bg-gray-100 rounded"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id, p.title)}
                          title="Delete page"
                          className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Clinical Dossiers Section */}
      <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#000731]/10 pb-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#000731] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#B8976C]" />
              <span>Scientific &amp; Formulation Dossiers (Blogs)</span>
            </h2>
            <p className="text-xs text-[#5A5D6B] mt-0.5">
              {blogs.length} clinical dossiers loaded live from MySQL (`blog_posts`).
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/blogs"
              target="_blank"
              className="text-xs uppercase font-semibold text-[#000731] hover:text-[#B8976C] flex items-center gap-1"
            >
              <span>View All On Boutique</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={handleOpenAddBlog}
              className="bg-[#000731] hover:bg-[#B8976C] text-white px-4 py-2 text-xs uppercase font-bold tracking-wider rounded-sm flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Blog Article</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {blogs.map((blog) => (
            <div
              key={blog.id}
              className="border border-[#000731]/10 rounded-sm p-4 hover:border-[#B8976C]/40 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.65rem] uppercase font-bold tracking-wider text-[#B8976C]">
                    {blog.category}
                  </span>
                  <span className={`text-[0.6rem] uppercase font-bold px-1.5 py-0.5 rounded ${blog.isPublished ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'}`}>
                    {blog.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
                <h4 className="font-serif font-bold text-sm text-[#000731] mt-1 line-clamp-2">
                  {blog.title}
                </h4>
                <p className="text-xs text-[#5A5D6B] mt-1.5 line-clamp-2">{blog.excerpt}</p>
              </div>

              <div className="pt-3 border-t border-[#000731]/5 mt-3 flex items-center justify-between text-[0.7rem]">
                <span className="text-[#8E909A]">{blog.date}</span>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/blogs/${blog.slug}`}
                    target="_blank"
                    className="p-1 text-[#000731] hover:text-[#B8976C]"
                    title="Preview article"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    onClick={() => {
                      setIsNewBlog(false);
                      setEditingBlog({ ...blog });
                    }}
                    className="p-1 text-[#000731] hover:text-[#B8976C]"
                    title="Edit article"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteBlog(blog.id, blog.title)}
                    className="p-1 text-rose-600 hover:text-rose-800"
                    title="Delete article"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Care FAQs Section */}
      <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#000731]/10 pb-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#000731] flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#B8976C]" />
              <span>Customer Care FAQs (`/faqs` &amp; PDP Two Questions)</span>
            </h2>
            <p className="text-xs text-[#5A5D6B] mt-0.5">
              {faqs.length} FAQ entries stored in MySQL (`faqs`).
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/faqs"
              target="_blank"
              className="text-xs uppercase font-semibold text-[#000731] hover:text-[#B8976C] flex items-center gap-1"
            >
              <span>View /faqs</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={handleOpenAddFaq}
              className="bg-[#000731] hover:bg-[#B8976C] text-white px-4 py-2 text-xs uppercase font-bold tracking-wider rounded-sm flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New FAQ</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#000731]/10 text-[#8E909A] uppercase tracking-wider">
              <tr>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Question</th>
                <th className="py-2.5 px-3">Order</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000731]/5">
              {faqs.map((faq) => (
                <tr key={faq.id} className="hover:bg-gray-50/70">
                  <td className="py-2.5 px-3 font-semibold uppercase text-[0.65rem] text-[#B8976C]">
                    {faq.category}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-bold text-[#000731]">{faq.question}</div>
                    <div className="text-[#5A5D6B] line-clamp-1">{faq.answer}</div>
                  </td>
                  <td className="py-2.5 px-3 text-[#8E909A]">{faq.sortOrder}</td>
                  <td className="py-2.5 px-3 text-right space-x-1 whitespace-nowrap">
                    <button
                      onClick={() => {
                        setIsNewFaq(false);
                        setEditingFaq({ ...faq });
                      }}
                      className="p-1.5 text-[#000731] hover:text-[#B8976C]"
                      title="Edit FAQ"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteFaq(faq.id, faq.question)}
                      className="p-1.5 text-rose-600 hover:text-rose-800"
                      title="Delete FAQ"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit CMS Page Modal */}
      {editingPage && (
        <div className="!mt-0 fixed inset-0 bg-[#000731]/75 backdrop-blur-md z-[9999] overflow-y-auto flex items-start sm:items-center justify-center p-4 sm:p-6">
          <div className="bg-white w-full max-w-3xl rounded-sm shadow-2xl p-6 sm:p-8 space-y-5 my-auto max-h-[88vh] overflow-y-auto animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#000731]/10 pb-4">
              <div>
                <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] block font-semibold">
                  Maison Content Architect
                </span>
                <h3 className="font-serif text-xl font-bold text-[#000731]">
                  {isNew ? 'Create New CMS Page' : `Edit: ${editingPage.title}`}
                </h3>
              </div>
              <button
                onClick={() => setEditingPage(null)}
                className="text-[#8E909A] hover:text-[#000731]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePage} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    Page Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPage.title || ''}
                    onChange={(e) => {
                      const title = e.target.value;
                      const slug = isNew
                        ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                        : editingPage.slug;
                      setEditingPage({ ...editingPage, title, slug });
                    }}
                    placeholder="e.g. Sustainability &amp; Eco-Luxury"
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    URL Path Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPage.slug || ''}
                    onChange={(e) => setEditingPage({ ...editingPage, slug: e.target.value })}
                    placeholder="e.g. sustainability"
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    SEO Meta Title
                  </label>
                  <input
                    type="text"
                    value={editingPage.metaTitle || ''}
                    onChange={(e) => setEditingPage({ ...editingPage, metaTitle: e.target.value })}
                    placeholder="e.g. Sustainability Principles | ORELLI PARIS"
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    SEO Meta Description
                  </label>
                  <input
                    type="text"
                    value={editingPage.metaDescription || ''}
                    onChange={(e) => setEditingPage({ ...editingPage, metaDescription: e.target.value })}
                    placeholder="Summary for search crawlers &amp; AI engines..."
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                  />
                </div>
              </div>

              {/* Media Upload Assistant for CMS Pages */}
              <div className="bg-[#FAF8F5] p-3 rounded border border-[#000731]/10 space-y-2">
                <MediaUploader
                  label="Upload Image / Asset for Page"
                  value={uploadedImgUrl}
                  onChange={(url) => setUploadedImgUrl(url)}
                  mediaType="image"
                  helpText="Upload an image to insert into your page content."
                  placeholder="/assets/story-science-pipette.jpg or /uploads/graphic.png"
                />
                {uploadedImgUrl && (
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[0.68rem] text-emerald-800 font-medium">Image uploaded ready to insert</span>
                    <button
                      type="button"
                      onClick={() => {
                        const imgTag = `<img src="${uploadedImgUrl}" alt="Atelier Visual" class="w-full my-4 rounded shadow-sm" />`;
                        setEditingPage({
                          ...editingPage,
                          contentHtml: (editingPage.contentHtml || '') + '\n' + imgTag,
                        });
                        setUploadedImgUrl('');
                        setFeedback({
                          type: 'success',
                          message: 'Inserted <img> tag into page content â€” save page to publish.',
                        });
                      }}
                      className="bg-[#000731] hover:bg-[#B8976C] text-white text-[0.65rem] uppercase font-bold tracking-wider px-3 py-1 rounded transition-colors"
                    >
                      + Insert &lt;img&gt; into Content
                    </button>
                  </div>
                )}
              </div>

              {/* Content Editor with Preview Tabs */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731]">
                    Page Content (HTML / Rich Text)
                  </label>
                  <div className="flex border border-[#000731]/15 rounded overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setPreviewTab('editor')}
                      className={`px-3 py-1 text-[0.68rem] font-bold uppercase transition-colors ${
                        previewTab === 'editor' ? 'bg-[#000731] text-white' : 'bg-gray-100 text-[#5A5D6B]'
                      }`}
                    >
                      Code / Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewTab('preview')}
                      className={`px-3 py-1 text-[0.68rem] font-bold uppercase transition-colors ${
                        previewTab === 'preview' ? 'bg-[#000731] text-white' : 'bg-gray-100 text-[#5A5D6B]'
                      }`}
                    >
                      Visual Preview
                    </button>
                  </div>
                </div>

                {previewTab === 'editor' ? (
                  <textarea
                    rows={8}
                    required
                    value={editingPage.contentHtml || ''}
                    onChange={(e) => setEditingPage({ ...editingPage, contentHtml: e.target.value })}
                    placeholder="<h3>Section Title</h3><p>Paragraph content...</p>"
                    className="w-full px-3 py-2.5 text-xs font-mono border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                  />
                ) : (
                  <div
                    className="border border-[#000731]/15 rounded-sm p-4 bg-[#FAF8F5] min-h-[180px] max-h-[300px] overflow-y-auto text-xs prose"
                    dangerouslySetInnerHTML={{ __html: editingPage.contentHtml || '<p>No content entered.</p>' }}
                  />
                )}
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPage.isPublished !== false}
                    onChange={(e) => setEditingPage({ ...editingPage, isPublished: e.target.checked })}
                    className="rounded border-[#000731]/20 text-[#000731] focus:ring-[#B8976C]"
                  />
                  <span className="text-xs font-semibold text-[#000731]">
                    Publish &amp; make accessible at /{editingPage.slug || 'url'}
                  </span>
                </label>
              </div>

              <div className="border-t border-[#000731]/10 pt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingPage(null)}
                  className="px-4 py-2 text-xs uppercase font-semibold text-[#5A5D6B] hover:text-[#000731]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#000731] hover:bg-[#B8976C] text-white px-6 py-2.5 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : isNew ? 'Create Page' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Blog Modal */}
      {editingBlog && (
        <div className="!mt-0 fixed inset-0 bg-[#000731]/75 backdrop-blur-md z-[9999] overflow-y-auto flex items-start sm:items-center justify-center p-4 sm:p-6">
          <div className="bg-white w-full max-w-3xl rounded-sm shadow-2xl p-6 sm:p-8 space-y-5 my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
              <h3 className="font-serif text-xl font-bold text-[#000731]">
                {isNewBlog ? 'Publish New Journal Dossier' : `Edit Blog: ${editingBlog.title}`}
              </h3>
              <button onClick={() => setEditingBlog(null)} className="text-[#8E909A]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveBlog} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">Article Title *</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.title || ''}
                    onChange={(e) => setEditingBlog({ ...editingBlog, title: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">URL Slug</label>
                  <input
                    type="text"
                    value={editingBlog.slug || ''}
                    onChange={(e) => setEditingBlog({ ...editingBlog, slug: e.target.value })}
                    placeholder="auto-generated if empty"
                    className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">Category</label>
                  <input
                    type="text"
                    value={editingBlog.category || ''}
                    onChange={(e) => setEditingBlog({ ...editingBlog, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">Read Time</label>
                  <input
                    type="text"
                    value={editingBlog.readTime || ''}
                    onChange={(e) => setEditingBlog({ ...editingBlog, readTime: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">Display Date</label>
                  <input
                    type="text"
                    value={editingBlog.date || ''}
                    onChange={(e) => setEditingBlog({ ...editingBlog, date: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <MediaUploader
                label="Cover Image"
                value={editingBlog.coverImageUrl || ''}
                onChange={(url) => setEditingBlog({ ...editingBlog, coverImageUrl: url })}
                mediaType="image"
                placeholder="/assets/blog-retinol-vs-antiageing.png"
              />
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">Excerpt</label>
                <textarea
                  rows={2}
                  value={editingBlog.excerpt || ''}
                  onChange={(e) => setEditingBlog({ ...editingBlog, excerpt: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">Article Content (HTML)</label>
                <textarea
                  rows={7}
                  required
                  value={editingBlog.contentHtml || ''}
                  onChange={(e) => setEditingBlog({ ...editingBlog, contentHtml: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded-sm"
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingBlog.isPublished !== false}
                  onChange={(e) => setEditingBlog({ ...editingBlog, isPublished: e.target.checked })}
                />
                <span className="text-xs font-semibold text-[#000731]">Published</span>
              </label>
              <div className="border-t border-[#000731]/10 pt-3 flex justify-end gap-2">
                <button type="button" onClick={() => setEditingBlog(null)} className="px-4 py-2 text-xs uppercase font-semibold text-[#5A5D6B]">Cancel</button>
                <button type="submit" className="bg-[#000731] hover:bg-[#B8976C] text-white px-6 py-2 text-xs uppercase font-bold rounded-sm">Save Article</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit FAQ Modal */}
      {editingFaq && (
        <div className="!mt-0 fixed inset-0 bg-[#000731]/75 backdrop-blur-md z-[9999] overflow-y-auto flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-sm shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
              <h3 className="font-serif text-lg font-bold text-[#000731]">
                {isNewFaq ? 'Create New FAQ Entry' : 'Edit FAQ Entry'}
              </h3>
              <button onClick={() => setEditingFaq(null)} className="text-[#8E909A]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveFaq} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">Category *</label>
                  <select
                    value={editingFaq.category || 'formulas'}
                    onChange={(e) => setEditingFaq({ ...editingFaq, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm bg-white"
                  >
                    <option value="formulas">formulas</option>
                    <option value="orders">orders</option>
                    <option value="delivery">delivery</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">Sort Order</label>
                  <input
                    type="number"
                    value={editingFaq.sortOrder ?? 1}
                    onChange={(e) => setEditingFaq({ ...editingFaq, sortOrder: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">Question *</label>
                <input
                  type="text"
                  required
                  value={editingFaq.question || ''}
                  onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">Answer *</label>
                <textarea
                  rows={4}
                  required
                  value={editingFaq.answer || ''}
                  onChange={(e) => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingFaq(null)} className="px-4 py-2 text-xs uppercase font-semibold text-[#5A5D6B]">Cancel</button>
                <button type="submit" className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2 text-xs uppercase font-bold rounded-sm">Save FAQ</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AdminConfirmModal
        config={confirmConfig}
        busy={confirmBusy}
        onClose={() => setConfirmConfig(null)}
      />
    </div>
  );
}
