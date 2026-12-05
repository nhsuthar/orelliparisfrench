'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Search,
  Mail,
  Phone,
  MapPin,
  Sparkles,
  ShoppingBag,
  DollarSign,
  CheckCircle,
  AlertCircle,
  X,
  Plus,
  Eye,
  Edit,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { StoreCustomer, StoreOrder } from '@/lib/types';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<StoreCustomer[]>([]);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<StoreCustomer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Partial<StoreCustomer> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    document.title = 'Clientele Directory | ORELLI PARIS Maison Admin';
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [resCust, resOrd] = await Promise.all([
        fetch('/api/admin/customers'),
        fetch('/api/admin/orders'),
      ]);

      const dataCust = await resCust.json();
      const dataOrd = await resOrd.json();

      if (resCust.ok && dataCust.success) {
        setCustomers(dataCust.customers);
      } else {
        setFeedback({ type: 'error', message: dataCust.error || 'Failed to load customer profiles from database.' });
      }
      if (resOrd.ok && dataOrd.success) {
        setOrders(dataOrd.orders);
      }
    } catch (err: any) {
      console.error('Error loading customer data:', err);
      setFeedback({ type: 'error', message: err?.message || 'Network error while loading customer profiles.' });
    } finally {
      setLoading(false);
    }
  };

  const totalClients = customers.length;
  const totalLTV = customers.reduce((acc, c) => acc + (c.totalSpent || 0), 0);
  const vipClients = customers.filter((c) => (c.totalSpent || 0) >= 4000).length;

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const matchSearch =
        c.fullName.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.toLowerCase().includes(search.toLowerCase()) ||
        (c.address?.city || '').toLowerCase().includes(search.toLowerCase()) ||
        (c.skinConcern || '').toLowerCase().includes(search.toLowerCase());

      return matchSearch;
    });
  }, [customers, search]);

  const customerOrders = useMemo(() => {
    if (!selectedCustomer) return [];
    return orders.filter(
      (o) =>
        o.customerEmail.toLowerCase() === selectedCustomer.email.toLowerCase() ||
        o.customerName.toLowerCase() === selectedCustomer.fullName.toLowerCase()
    );
  }, [selectedCustomer, orders]);

  const handleOpenAdd = () => {
    setIsNew(true);
    setEditingCustomer({
      fullName: '',
      email: '',
      phone: '+91 ',
      skinConcern: 'Dullness & Radiance Loss',
      totalOrders: 0,
      totalSpent: 0,
      status: 'ACTIVE',
      address: {
        line1: '',
        line2: '',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
      },
    });
  };

  const handleOpenEdit = (c: StoreCustomer) => {
    setIsNew(false);
    setEditingCustomer({ ...c });
  };

  const performSaveCustomer = async () => {
    if (!editingCustomer?.fullName || !editingCustomer?.email || !editingCustomer?.phone) return;

    setSaving(true);
    setConfirmBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/customers', {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingCustomer),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback({ type: 'success', message: `Customer "${editingCustomer.fullName}" saved successfully.` });
        setEditingCustomer(null);
        setConfirmConfig(null);
        loadData();
      } else {
        setFeedback({ type: 'error', message: data.error || 'Failed to save customer profile.' });
        setConfirmConfig(null);
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Error saving customer profile.' });
      setConfirmConfig(null);
    } finally {
      setSaving(false);
      setConfirmBusy(false);
    }
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer?.fullName || !editingCustomer?.email || !editingCustomer?.phone) return;
    setConfirmConfig({
      title: isNew ? 'Register New Customer' : 'Save Customer Profile',
      message: isNew
        ? `Confirm registering customer "${editingCustomer.fullName}" (${editingCustomer.email})?`
        : `Confirm saving profile updates for "${editingCustomer.fullName}"?`,
      confirmLabel: isNew ? 'Register Customer' : 'Save Changes',
      onConfirm: performSaveCustomer,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B8976C] mb-1">
            <Users className="w-4 h-4" />
            <span>Customer Concierge Registry</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#000731]">
            Customer Directory &amp; Skin Profiles
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            View customer purchase history, dermal skin concerns, delivery addresses, and lifetime patronage.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2.5 text-xs uppercase font-bold tracking-wider rounded-sm transition-all flex items-center gap-2 shadow-md w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Customer</span>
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
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-700">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white p-4 sm:p-5 rounded-sm border border-[#000731]/10 shadow-sm">
          <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] font-semibold block mb-1">
            Registered Clientele
          </span>
          <div className="text-2xl font-serif font-bold text-[#000731]">{totalClients}</div>
          <span className="text-[0.7rem] text-[#5A5D6B] mt-1 block">Active boutique accounts</span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-sm border border-[#000731]/10 shadow-sm">
          <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] font-semibold block mb-1">
            Total Patronage (LTV)
          </span>
          <div className="text-2xl font-serif font-bold text-[#000731]">
            â‚¹{totalLTV.toLocaleString('en-IN')}.00
          </div>
          <span className="text-[0.7rem] text-emerald-600 mt-1 block">Cumulative gross purchases</span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-sm border border-[#000731]/10 shadow-sm">
          <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] font-semibold block mb-1">
            Maison VIPs (&ge; â‚¹4,000)
          </span>
          <div className="text-2xl font-serif font-bold text-[#B8976C]">{vipClients}</div>
          <span className="text-[0.7rem] text-[#5A5D6B] mt-1 block">High-affinity patrons</span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-sm border border-[#000731]/10 shadow-sm">
          <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] font-semibold block mb-1">
            Account Status Health
          </span>
          <div className="text-2xl font-serif font-bold text-emerald-700">100%</div>
          <span className="text-[0.7rem] text-[#5A5D6B] mt-1 block">Fully verified profiles</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-sm border border-[#000731]/10 flex flex-col sm:flex-row justify-between sm:items-center gap-3 shadow-sm">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#000731]">
          Showing {filteredCustomers.length} Customer Profiles
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, email, phone, or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#000731]/10 text-[#8E909A] uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Customer Identity</th>
                <th className="py-3.5 px-4 font-semibold">Contact Details</th>
                <th className="py-3.5 px-4 font-semibold">Destination City</th>
                <th className="py-3.5 px-4 font-semibold">Primary Skin Concern</th>
                <th className="py-3.5 px-4 font-semibold">Total Orders</th>
                <th className="py-3.5 px-4 font-semibold">Lifetime Spend</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000731]/5">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#8E909A]">
                    Loading customer directory...
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#8E909A]">
                    No customers found matching query.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => {
                  const initials = c.fullName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2);

                  return (
                    <tr key={c.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#000731] text-[#B8976C] font-serif font-bold text-xs flex items-center justify-center flex-shrink-0">
                            {initials}
                          </div>
                          <div>
                            <div className="font-bold text-[#000731]">{c.fullName}</div>
                            <span className="text-[0.68rem] text-[#8E909A]">
                              Member since {new Date(c.createdAt).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-[#000731]">{c.email}</div>
                        <div className="text-[0.68rem] text-[#8E909A]">{c.phone}</div>
                      </td>
                      <td className="py-3.5 px-4 text-[#5A5D6B]">
                        {c.address?.city ? `${c.address.city}, ${c.address.state}` : 'â€”'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[0.65rem] font-semibold bg-[#FAF8F5] border border-[#000731]/10 text-[#000731]">
                          {c.skinConcern || 'General Radiance'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#000731]">
                        {c.totalOrders || 0} order{(c.totalOrders || 0) !== 1 ? 's' : ''}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#000731]">
                        â‚¹{(c.totalSpent || 0).toLocaleString('en-IN')}.00
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedCustomer(c)}
                            title="View Customer Dossier &amp; Order History"
                            className="p-1.5 text-[#000731] hover:text-[#B8976C] hover:bg-gray-100 rounded"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(c)}
                            title="Edit Profile &amp; Address"
                            className="p-1.5 text-[#000731] hover:text-[#B8976C] hover:bg-gray-100 rounded"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Dossier Modal */}
      {selectedCustomer && (
        <div className="!mt-0 fixed inset-0 bg-[#000731]/75 backdrop-blur-md z-[9999] overflow-y-auto flex items-start sm:items-center justify-center p-4 sm:p-6">
          <div className="bg-white w-full max-w-2xl rounded-sm shadow-2xl p-6 sm:p-8 space-y-6 my-auto max-h-[88vh] overflow-y-auto animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#000731]/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#000731] text-[#B8976C] font-serif font-bold text-sm flex items-center justify-center">
                  {selectedCustomer.fullName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#000731]">
                    {selectedCustomer.fullName}
                  </h3>
                  <span className="text-[0.7rem] text-[#8E909A]">
                    {selectedCustomer.email} &bull; {selectedCustomer.phone}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="text-[#8E909A] hover:text-[#000731]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#FAF8F5] p-4 rounded border border-[#000731]/10 text-xs">
              <div>
                <span className="text-[0.68rem] text-[#8E909A] uppercase font-bold block mb-0.5">
                  Skin Concern
                </span>
                <span className="font-bold text-[#000731]">{selectedCustomer.skinConcern || 'â€”'}</span>
              </div>
              <div>
                <span className="text-[0.68rem] text-[#8E909A] uppercase font-bold block mb-0.5">
                  Lifetime Value
                </span>
                <span className="font-bold text-[#B8976C]">
                  â‚¹{(selectedCustomer.totalSpent || 0).toLocaleString('en-IN')}.00
                </span>
              </div>
              <div>
                <span className="text-[0.68rem] text-[#8E909A] uppercase font-bold block mb-0.5">
                  Delivery City
                </span>
                <span className="font-bold text-[#000731]">
                  {selectedCustomer.address?.city || 'â€”'}
                </span>
              </div>
            </div>

            {/* Shipping Address */}
            {selectedCustomer.address && (
              <div className="text-xs">
                <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#000731] block mb-1">
                  Default Consignment Address
                </span>
                <p className="text-[#5A5D6B] bg-gray-50 p-3 rounded border border-gray-200">
                  {selectedCustomer.address.line1}
                  {selectedCustomer.address.line2 && `, ${selectedCustomer.address.line2}`}
                  <br />
                  {selectedCustomer.address.city}, {selectedCustomer.address.state} -{' '}
                  {selectedCustomer.address.pincode}
                </p>
              </div>
            )}

            {/* Order History */}
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-[#000731] mb-2">
                Order History ({customerOrders.length})
              </h4>
              {customerOrders.length === 0 ? (
                <p className="text-xs text-[#8E909A] italic p-4 bg-gray-50 rounded text-center">
                  No orders registered yet for this customer.
                </p>
              ) : (
                <div className="border border-[#000731]/10 divide-y divide-[#000731]/10 rounded-sm">
                  {customerOrders.map((ord) => (
                    <div key={ord.orderNumber} className="p-3 flex justify-between items-center text-xs">
                      <div>
                        <div className="font-bold text-[#000731]">#{ord.orderNumber}</div>
                        <div className="text-[0.68rem] text-[#8E909A]">
                          {new Date(ord.createdAt).toLocaleDateString('en-GB')} &bull;{' '}
                          {ord.items?.length || 0} item(s)
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-[#000731]">
                          â‚¹{ord.grandTotal?.toLocaleString('en-IN')}.00
                        </div>
                        <span className="text-[0.65rem] font-bold uppercase text-emerald-700">
                          {ord.orderStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-[#000731]/10 pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2 text-xs uppercase font-bold tracking-wider rounded transition-colors"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Customer Modal */}
      {editingCustomer && (
        <div className="!mt-0 fixed inset-0 bg-[#000731]/75 backdrop-blur-md z-[9999] overflow-y-auto flex items-start sm:items-center justify-center p-4 sm:p-6">
          <div className="bg-white w-full max-w-lg rounded-sm shadow-2xl p-6 sm:p-8 space-y-5 my-auto max-h-[88vh] overflow-y-auto animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#000731]/10 pb-3">
              <div>
                <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] block font-semibold">
                  Concierge Registry
                </span>
                <h3 className="font-serif text-xl font-bold text-[#000731]">
                  {isNew ? 'Register New Customer' : `Edit: ${editingCustomer.fullName}`}
                </h3>
              </div>
              <button
                onClick={() => setEditingCustomer(null)}
                className="text-[#8E909A] hover:text-[#000731]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  Customer Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingCustomer.fullName || ''}
                  onChange={(e) => setEditingCustomer({ ...editingCustomer, fullName: e.target.value })}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={editingCustomer.email || ''}
                    onChange={(e) => setEditingCustomer({ ...editingCustomer, email: e.target.value })}
                    placeholder="aarav@example.com"
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingCustomer.phone || ''}
                    onChange={(e) => setEditingCustomer({ ...editingCustomer, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#000731] mb-1">
                  Primary Skin Concern
                </label>
                <input
                  type="text"
                  value={editingCustomer.skinConcern || ''}
                  onChange={(e) => setEditingCustomer({ ...editingCustomer, skinConcern: e.target.value })}
                  placeholder="e.g. Dullness &amp; Radiance Loss, Anti-Ageing"
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
                />
              </div>

              <div className="bg-[#FAF8F5] p-3 rounded border border-[#000731]/10 space-y-3">
                <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#B8976C] block">
                  Delivery Address Details
                </span>

                <div>
                  <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1">
                    Address Line
                  </label>
                  <input
                    type="text"
                    value={editingCustomer.address?.line1 || ''}
                    onChange={(e) =>
                      setEditingCustomer({
                        ...editingCustomer,
                        address: {
                          line1: e.target.value,
                          city: editingCustomer.address?.city || '',
                          state: editingCustomer.address?.state || '',
                          pincode: editingCustomer.address?.pincode || '',
                        },
                      })
                    }
                    placeholder="B-402, Signature Towers"
                    className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded bg-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      value={editingCustomer.address?.city || ''}
                      onChange={(e) =>
                        setEditingCustomer({
                          ...editingCustomer,
                          address: { ...editingCustomer.address!, city: e.target.value },
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      value={editingCustomer.address?.state || ''}
                      onChange={(e) =>
                        setEditingCustomer({
                          ...editingCustomer,
                          address: { ...editingCustomer.address!, state: e.target.value },
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[0.68rem] font-semibold uppercase text-[#000731] mb-1">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      value={editingCustomer.address?.pincode || ''}
                      onChange={(e) =>
                        setEditingCustomer({
                          ...editingCustomer,
                          address: { ...editingCustomer.address!, pincode: e.target.value },
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs border border-[#000731]/15 rounded bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-[#000731]/10 pt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingCustomer(null)}
                  className="px-4 py-2 text-xs uppercase font-semibold text-[#5A5D6B] hover:text-[#000731]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2 text-xs uppercase font-bold tracking-wider rounded-sm transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : isNew ? 'Register Customer' : 'Save Changes'}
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
