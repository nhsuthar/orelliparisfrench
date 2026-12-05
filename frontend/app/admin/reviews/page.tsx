'use client';

import { useState, useEffect } from 'react';
import {
  MessageSquare,
  Star,
  Trash2,
  CheckCircle,
  XCircle,
  Plus,
  Mail,
  X,
} from 'lucide-react';
import type {
  StoreContactInquiry,
  StoreProduct,
  StoreProductReview,
} from '@/lib/types';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';

export default function AdminReviewsPage() {
  const [activeTab, setActiveTab] = useState<'reviews' | 'inquiries'>('reviews');
  const [reviews, setReviews] = useState<StoreProductReview[]>([]);
  const [inquiries, setInquiries] = useState<StoreContactInquiry[]>([]);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [creatingReview, setCreatingReview] = useState(false);
  const [newReview, setNewReview] = useState({
    productId: '',
    reviewerName: '',
    reviewerEmail: '',
    rating: 5,
    title: '',
    comment: '',
    status: 'APPROVED' as 'APPROVED' | 'PENDING' | 'REJECTED',
  });

  useEffect(() => {
    document.title = 'Customer Reviews & Inquiries | ORELLI PARIS Maison Admin';
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [revRes, inqRes, prodRes] = await Promise.all([
        fetch('/api/admin/reviews', { cache: 'no-store' }),
        fetch('/api/admin/inquiries', { cache: 'no-store' }),
        fetch('/api/admin/products', { cache: 'no-store' }),
      ]);
      const revData = await revRes.json();
      const inqData = await inqRes.json();
      const prodData = await prodRes.json();

      if (revRes.ok && revData.success) setReviews(revData.reviews || []);
      if (inqRes.ok && inqData.success) setInquiries(inqData.inquiries || []);
      if (prodRes.ok && prodData.success) {
        const list = prodData.products || [];
        setProducts(list);
        if (list[0] && !newReview.productId) {
          setNewReview((prev) => ({ ...prev, productId: list[0].id }));
        }
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Error loading reviews/inquiries.' });
    } finally {
      setLoading(false);
    }
  };

  const updateReviewStatus = (rev: StoreProductReview, nextStatus: 'APPROVED' | 'PENDING' | 'REJECTED') => {
    setConfirmConfig({
      title: 'Update Review Visibility',
      message: `Set review by "${rev.reviewerName}" for "${rev.productName}" to ${nextStatus}?`,
      confirmLabel: `Mark ${nextStatus}`,
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/reviews', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: rev.id, status: nextStatus }),
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to update status.');
          setFeedback({ type: 'success', message: `Review marked ${nextStatus}.` });
          loadAll();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error updating review.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const deleteReview = (rev: StoreProductReview) => {
    setConfirmConfig({
      title: 'Delete Customer Review',
      message: `Permanently delete review by "${rev.reviewerName}"?`,
      confirmLabel: 'Delete Review',
      tone: 'danger',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(rev.id)}`, {
            method: 'DELETE',
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to delete review.');
          setFeedback({ type: 'success', message: 'Review deleted cleanly.' });
          loadAll();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error deleting review.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const deleteInquiry = (inq: StoreContactInquiry) => {
    setConfirmConfig({
      title: 'Delete Inquiry',
      message: `Remove inquiry from "${inq.fullName}" (${inq.email})?`,
      confirmLabel: 'Delete Inquiry',
      tone: 'danger',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch(`/api/admin/inquiries?id=${encodeURIComponent(inq.id)}`, {
            method: 'DELETE',
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to delete inquiry.');
          setFeedback({ type: 'success', message: 'Inquiry deleted cleanly.' });
          loadAll();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error deleting inquiry.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.productId || !newReview.reviewerName || !newReview.comment) return;
    setConfirmConfig({
      title: 'Publish Product Review',
      message: `Save review by "${newReview.reviewerName}" to MySQL?`,
      confirmLabel: 'Publish Review',
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/reviews', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newReview),
          });
          const data = await res.json();
          if (!res.ok || !data.success) throw new Error(data.error || 'Failed to add review.');
          setFeedback({ type: 'success', message: 'Product review saved to MySQL.' });
          setCreatingReview(false);
          setNewReview({
            productId: products[0]?.id || '',
            reviewerName: '',
            reviewerEmail: '',
            rating: 5,
            title: '',
            comment: '',
            status: 'APPROVED',
          });
          loadAll();
        } catch (err: any) {
          setFeedback({ type: 'error', message: err?.message || 'Error adding review.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#000731]/10 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#000731]">
            Customer Reviews &amp; Care Inquiries
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-0.5">
            Moderate product reviews submitted on PDPs and view messages from /contact.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded-sm ${
              activeTab === 'reviews'
                ? 'bg-[#000731] text-white'
                : 'bg-white border border-[#000731]/15 text-[#000731]'
            }`}
          >
            Reviews ({reviews.length})
          </button>
          <button
            onClick={() => setActiveTab('inquiries')}
            className={`px-4 py-2 text-xs uppercase font-bold tracking-wider rounded-sm ${
              activeTab === 'inquiries'
                ? 'bg-[#000731] text-white'
                : 'bg-white border border-[#000731]/15 text-[#000731]'
            }`}
          >
            Contact Inquiries ({inquiries.length})
          </button>
          {activeTab === 'reviews' && (
            <button
              onClick={() => setCreatingReview(true)}
              className="bg-[#B8976C] hover:bg-[#000731] text-white px-4 py-2 text-xs uppercase font-bold tracking-wider rounded-sm flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Review</span>
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded text-xs flex items-center gap-2 font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          ) : (
            <XCircle className="w-4 h-4 text-rose-600" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {activeTab === 'reviews' ? (
        <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-[#000731]/10 text-[#8E909A] uppercase tracking-wider text-[0.65rem]">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Reviewer</th>
                <th className="py-3 px-4">Rating &amp; Review</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000731]/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#8E909A]">
                    Loading customer reviews...
                  </td>
                </tr>
              ) : reviews.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#8E909A]">
                    No customer reviews submitted yet.
                  </td>
                </tr>
              ) : (
                reviews.map((rev) => (
                  <tr key={rev.id} className="hover:bg-gray-50/70">
                    <td className="py-3.5 px-4 font-bold text-[#000731]">
                      {rev.productName || rev.productSlug}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#000731]">{rev.reviewerName}</div>
                      {rev.reviewerEmail && (
                        <div className="text-[0.68rem] text-[#8E909A]">{rev.reviewerEmail}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 max-w-md">
                      <div className="text-[#B8976C] font-bold mb-0.5 flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span>{rev.rating}/5</span>
                        {rev.title && (
                          <span className="text-[#000731] ml-1">â€” {rev.title}</span>
                        )}
                      </div>
                      <p className="text-[#5A5D6B]">{rev.comment}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[0.65rem] font-bold uppercase ${
                          rev.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : rev.status === 'REJECTED'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {rev.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                      {rev.status !== 'APPROVED' && (
                        <button
                          onClick={() => updateReviewStatus(rev, 'APPROVED')}
                          className="px-2.5 py-1 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 rounded font-semibold"
                        >
                          Approve
                        </button>
                      )}
                      {rev.status === 'APPROVED' && (
                        <button
                          onClick={() => updateReviewStatus(rev, 'REJECTED')}
                          className="px-2.5 py-1 bg-amber-50 text-amber-800 hover:bg-amber-100 rounded font-semibold"
                        >
                          Hide
                        </button>
                      )}
                      <button
                        onClick={() => deleteReview(rev)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                        title="Delete review"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-[#000731]/10 text-[#8E909A] uppercase tracking-wider text-[0.65rem]">
                <th className="py-3 px-4">Patron</th>
                <th className="py-3 px-4">Subject &amp; Order</th>
                <th className="py-3 px-4">Message</th>
                <th className="py-3 px-4">Received</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000731]/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#8E909A]">
                    Loading inquiries...
                  </td>
                </tr>
              ) : inquiries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#8E909A]">
                    No customer care inquiries logged yet.
                  </td>
                </tr>
              ) : (
                inquiries.map((inq) => (
                  <tr key={inq.id} className="hover:bg-gray-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#000731]">{inq.fullName}</div>
                      <div className="text-[#5A5D6B] flex items-center gap-1">
                        <Mail className="w-3 h-3 text-[#B8976C]" />
                        <span>{inq.email}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#000731]">{inq.subject}</div>
                      {inq.orderNumber && (
                        <div className="font-mono text-[0.68rem] text-[#8E909A]">
                          Order #{inq.orderNumber}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 max-w-md text-[#5A5D6B]">{inq.message}</td>
                    <td className="py-3.5 px-4 text-[#8E909A]">
                      {new Date(inq.createdAt).toLocaleDateString('en-GB')}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => deleteInquiry(inq)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                        title="Delete inquiry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {creatingReview && (
        <div className="!mt-0 fixed inset-0 bg-[#000731]/75 backdrop-blur-md z-[9999] overflow-y-auto flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-sm shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
              <h3 className="font-serif text-lg font-bold text-[#000731] flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#B8976C]" />
                <span>Add Verified Customer Review</span>
              </h3>
              <button onClick={() => setCreatingReview(false)} className="text-[#8E909A]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddReview} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Product Formulation *
                </label>
                <select
                  value={newReview.productId}
                  onChange={(e) => setNewReview({ ...newReview, productId: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm bg-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Reviewer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newReview.reviewerName}
                    onChange={(e) => setNewReview({ ...newReview, reviewerName: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Rating (1-5)
                  </label>
                  <select
                    value={newReview.rating}
                    onChange={(e) =>
                      setNewReview({ ...newReview, rating: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm bg-white"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  value={newReview.title}
                  onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Review Comment *
                </label>
                <textarea
                  required
                  rows={3}
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreatingReview(false)}
                  className="px-4 py-2 text-xs uppercase font-semibold text-[#5A5D6B]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2 text-xs uppercase font-bold rounded-sm"
                >
                  Save Review
                </button>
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
