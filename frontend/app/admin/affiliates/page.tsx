'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Share2,
  Plus,
  CheckCircle2,
  Ban,
  IndianRupee,
  Edit3,
  X,
  Eye,
} from 'lucide-react';

interface AdminAffiliate {
  id: number;
  name: string;
  email: string;
  phone: string;
  code: string;
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED';
  commissionRate: number;
  customerDiscountRate: number;
  channelUrl?: string;
  upiId?: string;
  bankDetails?: string;
  createdAt: string;
  stats: {
    totalClicks: number;
    totalOrders: number;
    totalSales: number;
    pendingCommission: number;
    approvedCommission: number;
    paidCommission: number;
  };
}

interface AffiliateDetail {
  affiliate: AdminAffiliate;
  commissions: Array<{
    id: number;
    orderNumber: string;
    orderAmount: number;
    commissionRate: number;
    commissionAmount: number;
    status: string;
    createdAt: string;
  }>;
  payouts: Array<{
    id: number;
    amount: number;
    paymentMethod: string;
    referenceId: string;
    paidAt: string;
  }>;
}

export default function AdminAffiliatesPage() {
  const [affiliates, setAffiliates] = useState<AdminAffiliate[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);

  // Add affiliate modal
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({
    name: '',
    email: '',
    phone: '',
    code: '',
    commissionRate: '10',
    customerDiscountRate: '0',
    channelUrl: '',
    upiId: '',
  });

  // Edit modal
  const [editing, setEditing] = useState<AdminAffiliate | null>(null);
  const [editRate, setEditRate] = useState('10');
  const [editDiscount, setEditDiscount] = useState('0');
  const [editCode, setEditCode] = useState('');

  // Payout modal
  const [payingFor, setPayingFor] = useState<AdminAffiliate | null>(null);
  const [payoutMethod, setPayoutMethod] = useState('UPI');
  const [payoutRef, setPayoutRef] = useState('');
  const [payoutNotes, setPayoutNotes] = useState('');

  // Detail drawer
  const [detail, setDetail] = useState<AffiliateDetail | null>(null);

  const loadAffiliates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/affiliates', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success) {
        setAffiliates(data.affiliates || []);
      }
    } catch {
      setNotice({ text: 'Failed to load affiliates.', error: true });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAffiliates();
  }, [loadAffiliates]);

  const handleStatusChange = async (id: number, status: 'ACTIVE' | 'SUSPENDED') => {
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/affiliates/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status.');
      setNotice({ text: `Affiliate status updated to ${status}.` });
      await loadAffiliates();
    } catch (err: any) {
      setNotice({ text: err.message, error: true });
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      const res = await fetch('/api/admin/affiliates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...addForm,
          commissionRate: Number(addForm.commissionRate),
          customerDiscountRate: Number(addForm.customerDiscountRate),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add affiliate.');
      setShowAdd(false);
      setAddForm({
        name: '',
        email: '',
        phone: '',
        code: '',
        commissionRate: '10',
        customerDiscountRate: '0',
        channelUrl: '',
        upiId: '',
      });
      setNotice({ text: `Affiliate ${data.affiliate.name} (${data.affiliate.code}) created & activated.` });
      await loadAffiliates();
    } catch (err: any) {
      setNotice({ text: err.message, error: true });
    }
  };

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/affiliates/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: editCode,
          commissionRate: Number(editRate),
          customerDiscountRate: Number(editDiscount),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed.');
      setEditing(null);
      setNotice({ text: 'Affiliate rates & code updated.' });
      await loadAffiliates();
    } catch (err: any) {
      setNotice({ text: err.message, error: true });
    }
  };

  const handlePayoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingFor) return;
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/affiliates/${payingFor.id}/payout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentMethod: payoutMethod,
          referenceId: payoutRef,
          notes: payoutNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Payout failed.');
      setPayingFor(null);
      setPayoutRef('');
      setPayoutNotes('');
      setNotice({
        text: `Payout of ₹${Number(data.payout.amount).toLocaleString('en-IN')} recorded (${data.settledCount} commissions settled).`,
      });
      await loadAffiliates();
    } catch (err: any) {
      setNotice({ text: err.message, error: true });
    }
  };

  const openDetail = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/affiliates/${id}`, { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.success) {
        setDetail(data);
      }
    } catch {
      // ignore
    }
  };

  const totalSales = affiliates.reduce((s, a) => s + a.stats.totalSales, 0);
  const totalApprovedUnpaid = affiliates.reduce((s, a) => s + a.stats.approvedCommission, 0);
  const totalPaid = affiliates.reduce((s, a) => s + a.stats.paidCommission, 0);
  const pendingApplications = affiliates.filter((a) => a.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#000731] flex items-center gap-2">
            <Share2 className="w-6 h-6 text-[#B8976C]" />
            Affiliates &amp; Commissions
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            Approve creators, customize commission &amp; customer discount rates, and settle approved payouts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#000731] text-white text-xs uppercase tracking-wider font-semibold rounded-sm hover:bg-[#000731]/90"
        >
          <Plus className="w-4 h-4" /> Add Affiliate
        </button>
      </div>

      {notice && (
        <div
          className={`p-3 text-xs rounded-sm border ${
            notice.error
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 border border-[#000731]/10 rounded-sm">
          <div className="text-[11px] uppercase tracking-wider text-[#8E909A]">Active / Pending</div>
          <div className="text-2xl font-serif font-bold mt-1">
            {affiliates.filter((a) => a.status === 'ACTIVE').length}{' '}
            <span className="text-xs font-sans font-normal text-amber-700">
              ({pendingApplications} pending)
            </span>
          </div>
        </div>
        <div className="bg-white p-4 border border-[#000731]/10 rounded-sm">
          <div className="text-[11px] uppercase tracking-wider text-[#8E909A]">Affiliate Sales</div>
          <div className="text-2xl font-serif font-bold mt-1">
            ₹{totalSales.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-white p-4 border border-[#000731]/10 rounded-sm">
          <div className="text-[11px] uppercase tracking-wider text-[#8E909A]">Payable Now</div>
          <div className="text-2xl font-serif font-bold mt-1 text-emerald-700">
            ₹{totalApprovedUnpaid.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-white p-4 border border-[#000731]/10 rounded-sm">
          <div className="text-[11px] uppercase tracking-wider text-[#8E909A]">Total Paid Out</div>
          <div className="text-2xl font-serif font-bold mt-1">
            ₹{totalPaid.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Affiliates Table */}
      <div className="bg-white border border-[#000731]/10 rounded-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#000731]/10 bg-[#FAF8F5] text-[#5A5D6B] uppercase text-[10px] tracking-wider">
              <th className="py-3 px-4">Partner</th>
              <th className="py-3 px-3">Code / Rates</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3">Clicks / Orders</th>
              <th className="py-3 px-3">Sales</th>
              <th className="py-3 px-3">Pending / Approved</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#5A5D6B]">
                  Loading affiliates...
                </td>
              </tr>
            ) : affiliates.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#5A5D6B]">
                  No affiliates registered yet.
                </td>
              </tr>
            ) : (
              affiliates.map((a) => (
                <tr key={a.id} className="border-b border-[#000731]/5 hover:bg-[#FAF8F5]/50">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#000731]">{a.name}</div>
                    <div className="text-[#5A5D6B]">{a.email}</div>
                    <div className="text-[11px] text-[#8E909A]">
                      {a.phone} {a.upiId ? `• UPI: ${a.upiId}` : ''}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-mono font-bold text-[#000731] bg-[#FAF8F5] px-2 py-0.5 border border-[#000731]/15">
                      {a.code}
                    </span>
                    <div className="text-[11px] text-[#5A5D6B] mt-1">
                      Comm: {a.commissionRate}% &middot; Disc: {a.customerDiscountRate}%
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 text-[10px] uppercase font-semibold rounded-sm ${
                        a.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : a.status === 'PENDING'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    {a.stats.totalClicks} clicks / {a.stats.totalOrders} orders
                  </td>
                  <td className="py-3 px-3 font-semibold">
                    ₹{a.stats.totalSales.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3">
                    <div className="text-amber-700">
                      Pending: ₹{a.stats.pendingCommission.toLocaleString('en-IN')}
                    </div>
                    <div className="text-emerald-700 font-semibold">
                      Payable: ₹{a.stats.approvedCommission.toLocaleString('en-IN')}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openDetail(a.id)}
                      title="View Ledger"
                      className="p-1.5 border border-[#000731]/15 hover:bg-[#FAF8F5] rounded-sm"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(a);
                        setEditCode(a.code);
                        setEditRate(String(a.commissionRate));
                        setEditDiscount(String(a.customerDiscountRate));
                      }}
                      title="Edit Code & Rates"
                      className="p-1.5 border border-[#000731]/15 hover:bg-[#FAF8F5] rounded-sm"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {a.status !== 'ACTIVE' ? (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(a.id, 'ACTIVE')}
                        title="Approve / Activate"
                        className="p-1.5 bg-emerald-600 text-white rounded-sm hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(a.id, 'SUSPENDED')}
                        title="Suspend"
                        className="p-1.5 border border-rose-300 text-rose-700 rounded-sm hover:bg-rose-50"
                      >
                        <Ban className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {a.stats.approvedCommission > 0 && (
                      <button
                        type="button"
                        onClick={() => setPayingFor(a)}
                        title="Record Payout"
                        className="inline-flex items-center gap-1 px-2 py-1 bg-[#000731] text-white text-[10px] uppercase tracking-wider font-semibold rounded-sm"
                      >
                        <IndianRupee className="w-3 h-3" /> Pay
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Affiliate Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md p-6 rounded-sm shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h2 className="font-serif text-xl font-bold">Add Affiliate Partner</h2>
              <button type="button" onClick={() => setShowAdd(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <input
                required
                placeholder="Full Name *"
                value={addForm.name}
                onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-[#000731]/20"
              />
              <input
                required
                type="email"
                placeholder="Email *"
                value={addForm.email}
                onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                className="w-full px-3 py-2 border border-[#000731]/20"
              />
              <input
                required
                placeholder="Phone *"
                value={addForm.phone}
                onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                className="w-full px-3 py-2 border border-[#000731]/20"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  placeholder="Code (e.g. VIP10)"
                  value={addForm.code}
                  onChange={(e) => setAddForm({ ...addForm, code: e.target.value.toUpperCase() })}
                  className="px-3 py-2 border border-[#000731]/20 uppercase"
                />
                <input
                  type="number"
                  step="0.5"
                  placeholder="Comm %"
                  value={addForm.commissionRate}
                  onChange={(e) => setAddForm({ ...addForm, commissionRate: e.target.value })}
                  className="px-3 py-2 border border-[#000731]/20"
                />
                <input
                  type="number"
                  step="0.5"
                  placeholder="Cust Disc %"
                  value={addForm.customerDiscountRate}
                  onChange={(e) => setAddForm({ ...addForm, customerDiscountRate: e.target.value })}
                  className="px-3 py-2 border border-[#000731]/20"
                />
              </div>
              <input
                placeholder="Instagram / Channel URL"
                value={addForm.channelUrl}
                onChange={(e) => setAddForm({ ...addForm, channelUrl: e.target.value })}
                className="w-full px-3 py-2 border border-[#000731]/20"
              />
              <input
                placeholder="UPI ID (Optional)"
                value={addForm.upiId}
                onChange={(e) => setAddForm({ ...addForm, upiId: e.target.value })}
                className="w-full px-3 py-2 border border-[#000731]/20"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-[#000731] text-white uppercase tracking-wider font-semibold"
              >
                Create &amp; Activate Partner
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Rates Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm p-6 rounded-sm shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h2 className="font-serif text-lg font-bold">Edit {editing.name}</h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEditSave} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Referral Code</label>
                <input
                  required
                  value={editCode}
                  onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 border border-[#000731]/20 uppercase"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Commission Rate (%)</label>
                <input
                  required
                  type="number"
                  step="0.5"
                  value={editRate}
                  onChange={(e) => setEditRate(e.target.value)}
                  className="w-full px-3 py-2 border border-[#000731]/20"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Customer Discount (%)</label>
                <input
                  required
                  type="number"
                  step="0.5"
                  value={editDiscount}
                  onChange={(e) => setEditDiscount(e.target.value)}
                  className="w-full px-3 py-2 border border-[#000731]/20"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#000731] text-white uppercase tracking-wider font-semibold"
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Record Payout Modal */}
      {payingFor && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm p-6 rounded-sm shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h2 className="font-serif text-lg font-bold">Record Payout</h2>
              <button type="button" onClick={() => setPayingFor(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-[#FAF8F5] p-3 text-xs space-y-1 border border-[#000731]/10">
              <div>
                <strong>Partner:</strong> {payingFor.name} ({payingFor.code})
              </div>
              <div>
                <strong>Payable Amount:</strong> ₹
                {payingFor.stats.approvedCommission.toLocaleString('en-IN')}
              </div>
              {payingFor.upiId && (
                <div>
                  <strong>UPI ID:</strong> {payingFor.upiId}
                </div>
              )}
            </div>
            <form onSubmit={handlePayoutSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Payment Method</label>
                <select
                  value={payoutMethod}
                  onChange={(e) => setPayoutMethod(e.target.value)}
                  className="w-full px-3 py-2 border border-[#000731]/20"
                >
                  <option value="UPI">UPI</option>
                  <option value="NEFT">NEFT / IMPS Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">UTR / Transaction Reference *</label>
                <input
                  required
                  value={payoutRef}
                  onChange={(e) => setPayoutRef(e.target.value)}
                  placeholder="e.g. UTR432198765"
                  className="w-full px-3 py-2 border border-[#000731]/20"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Notes (Optional)</label>
                <input
                  value={payoutNotes}
                  onChange={(e) => setPayoutNotes(e.target.value)}
                  placeholder="Monthly settlement"
                  className="w-full px-3 py-2 border border-[#000731]/20"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-700 text-white uppercase tracking-wider font-semibold"
              >
                Mark Paid &amp; Notify Partner
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detail && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl p-6 rounded-sm shadow-xl max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h2 className="font-serif text-xl font-bold">
                  {detail.affiliate.name} ({detail.affiliate.code})
                </h2>
                <p className="text-xs text-[#5A5D6B]">
                  {detail.affiliate.email} &middot; {detail.affiliate.channelUrl || 'No URL'}
                </p>
              </div>
              <button type="button" onClick={() => setDetail(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs space-y-1 bg-[#FAF8F5] p-3 border border-[#000731]/10">
              <div>
                <strong>UPI:</strong> {detail.affiliate.upiId || 'Not set'}
              </div>
              <div>
                <strong>Bank Details:</strong> {detail.affiliate.bankDetails || 'Not set'}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-xs uppercase tracking-wider mb-2">
                Commission Ledger ({detail.commissions.length})
              </h3>
              <div className="overflow-x-auto border border-[#000731]/10">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-[#000731]/10">
                      <th className="p-2">Order</th>
                      <th className="p-2">Amount</th>
                      <th className="p-2">Commission</th>
                      <th className="p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.commissions.map((c) => (
                      <tr key={c.id} className="border-b border-[#000731]/5">
                        <td className="p-2 font-semibold">#{c.orderNumber}</td>
                        <td className="p-2">₹{c.orderAmount.toLocaleString('en-IN')}</td>
                        <td className="p-2">
                          ₹{c.commissionAmount.toLocaleString('en-IN')} ({c.commissionRate}%)
                        </td>
                        <td className="p-2">{c.status}</td>
                      </tr>
                    ))}
                    {detail.commissions.length === 0 && (
                      <tr>
                        <td colSpan={4} className="p-3 text-center text-[#5A5D6B]">
                          No commissions yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
