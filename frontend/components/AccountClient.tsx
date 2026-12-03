'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Package, MapPin, User, Download, Truck, Search, Sparkles } from 'lucide-react';
import type { OrderRecord, StoreCustomer } from '@/lib/types';

interface AccountAddress {
  id: string;
  addressType: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

interface Props {
  initialQuery?: string;
}

export default function AccountClient({ initialQuery = '' }: Props) {
  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'profile'>('orders');
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [searchedQuery, setSearchedQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [customer, setCustomer] = useState<StoreCustomer | null>(null);
  const [addresses, setAddresses] = useState<AccountAddress[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const performLookup = useCallback(async (queryValue: string) => {
    const trimmed = queryValue.trim();
    if (!trimmed) {
      setCustomer(null);
      setAddresses([]);
      setOrders([]);
      setSearchedQuery('');
      return;
    }

    setLoading(true);
    setError(null);
    setSearchedQuery(trimmed);

    try {
      const res = await fetch(`/api/storefront/account?query=${encodeURIComponent(trimmed)}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to look up records in database.');
      }
      setCustomer(data.customer || null);
      setAddresses(Array.isArray(data.addresses) ? data.addresses : []);
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('orelli_account_query', trimmed);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to query database right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const savedQuery =
      initialQuery ||
      (typeof window !== 'undefined' ? sessionStorage.getItem('orelli_account_query') || '' : '');
    if (savedQuery) {
      setSearchInput(savedQuery);
      performLookup(savedQuery);
    }
  }, [initialQuery, performLookup]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(searchInput);
  };

  const patronName = customer?.fullName || orders[0]?.customerName || '';
  const patronEmail = customer?.email || orders[0]?.customerEmail || '';
  const patronPhone = customer?.phone || orders[0]?.customerPhone || '';

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-12 lg:py-16">
      <div className="max-w-[1240px] mx-auto px-6 lg:px-8">
        {/* Patron Lookup / Header Banner */}
        <div className="bg-[#000731] text-white p-8 lg:p-10 rounded-sm mb-10 shadow-md border-b-2 border-[#B8976C] space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 bg-white/10 rounded-full text-[0.65rem] uppercase tracking-widest text-[#B8976C] font-semibold mb-2">
                <Sparkles className="w-3 h-3" />
                <span>Orelli Paris · Client Consignments</span>
              </div>
              <h1 className="font-serif text-2xl lg:text-3xl font-medium">
                {patronName ? `Bonjour, ${patronName}` : 'Track Orders & Patron Profile'}
              </h1>
              <p className="text-xs text-[#CBD5E1] mt-1 font-light">
                {patronEmail
                  ? `${patronEmail}${patronPhone ? ` · ${patronPhone}` : ''}`
                  : 'Enter your Order Number (e.g. OR-892104) or Email Address to view live consignments, invoices, and saved addresses.'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/shop"
                className="bg-[#B8976C] hover:bg-[#c9a77b] text-[#000731] px-6 py-2.5 text-xs uppercase tracking-wider font-bold rounded-sm transition-colors whitespace-nowrap"
              >
                Explore Collection
              </Link>
            </div>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-white/10"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#B8976C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter Order Number (e.g. OR-892104) or Email Address..."
                aria-label="Order number or email address"
                className="w-full bg-white text-[#000731] pl-10 pr-4 py-3 text-sm rounded-sm outline-none"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-[#B8976C] hover:bg-[#c9a77b] text-[#000731] px-7 py-3 text-xs uppercase tracking-wider font-bold rounded-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              {loading ? 'Looking up...' : 'Find My Orders'}
            </button>
          </form>

          {error && (
            <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/30 px-4 py-2 rounded-sm">
              {error}
            </p>
          )}
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Navigation */}
          <div className="lg:col-span-3 space-y-2">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`w-full text-left px-5 py-3.5 text-xs uppercase tracking-wider font-semibold rounded-sm flex items-center gap-3 transition-colors ${
                activeTab === 'orders'
                  ? 'bg-[#000731] text-white'
                  : 'bg-white text-[#5A5D6B] hover:bg-gray-50 border border-[#000731]/10'
              }`}
            >
              <Package className="w-4 h-4 text-[#B8976C]" />
              <span>Orders &amp; Shipments ({orders.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('addresses')}
              className={`w-full text-left px-5 py-3.5 text-xs uppercase tracking-wider font-semibold rounded-sm flex items-center gap-3 transition-colors ${
                activeTab === 'addresses'
                  ? 'bg-[#000731] text-white'
                  : 'bg-white text-[#5A5D6B] hover:bg-gray-50 border border-[#000731]/10'
              }`}
            >
              <MapPin className="w-4 h-4 text-[#B8976C]" />
              <span>Saved Addresses ({addresses.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`w-full text-left px-5 py-3.5 text-xs uppercase tracking-wider font-semibold rounded-sm flex items-center gap-3 transition-colors ${
                activeTab === 'profile'
                  ? 'bg-[#000731] text-white'
                  : 'bg-white text-[#5A5D6B] hover:bg-gray-50 border border-[#000731]/10'
              }`}
            >
              <User className="w-4 h-4 text-[#B8976C]" />
              <span>Patron Profile</span>
            </button>
          </div>

          {/* Right Content Area */}
          <div className="lg:col-span-9 space-y-6">
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <h2 className="font-serif text-xl font-medium text-[#000731] border-b border-[#000731]/10 pb-3">
                  Consignment History &amp; Live Tracking
                </h2>

                {!searchedQuery ? (
                  <div className="bg-white border border-[#000731]/10 rounded-sm p-8 text-center text-sm text-[#5A5D6B]">
                    Search with your Order Number or Email above to view live consignments stored in your account.
                  </div>
                ) : loading ? (
                  <div className="bg-white border border-[#000731]/10 rounded-sm p-8 text-center text-sm text-[#5A5D6B]">
                    Loading consignments...
                  </div>
                ) : orders.length === 0 ? (
                  <div className="bg-white border border-[#000731]/10 rounded-sm p-8 text-center text-sm text-[#5A5D6B]">
                    No orders matched <strong>{searchedQuery}</strong>. Please check the order number or email used at checkout.
                  </div>
                ) : (
                  orders.map((ord) => {
                    const stepWidth =
                      ord.fulfillmentStatus === 'DELIVERED'
                        ? '100%'
                        : ord.fulfillmentStatus === 'SHIPPED'
                          ? '66%'
                          : ord.fulfillmentStatus === 'PROCESSING'
                            ? '33%'
                            : '15%';

                    return (
                      <div
                        key={ord.orderNumber}
                        className="bg-white border border-[#000731]/10 rounded-sm p-6 lg:p-8 shadow-sm space-y-6"
                      >
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-[#000731]/10 pb-4">
                          <div>
                            <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] block">
                              Consignment #{ord.orderNumber}
                            </span>
                            <span className="font-serif text-base font-bold text-[#000731]">
                              Ordered on{' '}
                              {new Date(ord.createdAt).toLocaleDateString('en-GB', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })}{' '}
                              &middot; ₹{ord.grandTotal.toLocaleString('en-IN')}.00
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span
                              className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                                ord.fulfillmentStatus === 'DELIVERED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {ord.fulfillmentStatus}
                            </span>

                            <a
                              href={`/api/invoice/${ord.orderNumber}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-[#000731] hover:text-[#B8976C] border border-[#000731]/20 px-3 py-1.5 rounded-sm transition-colors"
                            >
                              <Download className="w-3.5 h-3.5 text-[#B8976C]" />
                              <span>PDF Tax Invoice</span>
                            </a>
                          </div>
                        </div>

                        <div className="py-2">
                          <div className="flex items-center justify-between text-xs text-[#5A5D6B] mb-2 font-medium">
                            <span>1. Order Placed</span>
                            <span>2. Preparing</span>
                            <span>3. Dispatched</span>
                            <span>4. Delivered</span>
                          </div>
                          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-[#B8976C] h-full rounded-full transition-all duration-500"
                              style={{ width: stepWidth }}
                            />
                          </div>
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#8E909A]">
                            <span className="flex items-center gap-1.5">
                              <Truck className="w-4 h-4 text-[#B8976C]" />
                              {ord.shiprocketAwb ? (
                                <>
                                  AWB: <strong className="text-[#000731]">{ord.shiprocketAwb}</strong>{' '}
                                  {ord.shiprocketCourier ? `via ${ord.shiprocketCourier}` : ''}
                                </>
                              ) : (
                                <span>{ord.trackingStatus || 'Preparing consignment for dispatch'}</span>
                              )}
                            </span>
                            {ord.trackingStatus && (
                              <span className="text-emerald-700 font-medium">{ord.trackingStatus}</span>
                            )}
                          </div>
                        </div>

                        <div className="border-t border-[#000731]/5 pt-4">
                          <h4 className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] font-semibold mb-2">
                            Formulations in this Parcel:
                          </h4>
                          <ul className="space-y-1">
                            {ord.items.map((item, idx) => (
                              <li key={idx} className="text-xs text-[#000731] font-medium">
                                &bull; {item.quantity}× {item.name} — ₹
                                {Number(item.total || item.unitPrice * item.quantity).toLocaleString('en-IN')}.00
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="bg-white border border-[#000731]/10 rounded-sm p-6 lg:p-8 shadow-sm space-y-6">
                <h2 className="font-serif text-xl font-medium text-[#000731] border-b border-[#000731]/10 pb-3">
                  Registered Delivery Addresses
                </h2>
                {addresses.length === 0 ? (
                  <p className="text-sm text-[#5A5D6B]">
                    {searchedQuery
                      ? 'No saved delivery addresses found for this account.'
                      : 'Look up your order number or email above to view registered addresses.'}
                  </p>
                ) : (
                  addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="border border-[#B8976C] bg-[#FAF8F5] p-5 rounded-sm relative"
                    >
                      {addr.isDefault && (
                        <span className="inline-block mb-2 bg-[#B8976C] text-[#000731] text-[0.65rem] font-bold px-2 py-0.5 uppercase tracking-wider">
                          Default Shipping
                        </span>
                      )}
                      <h4 className="font-serif font-bold text-[#000731] text-sm mb-1">
                        {addr.recipientName} ({addr.addressType})
                      </h4>
                      <p className="text-xs text-[#5A5D6B] font-light leading-relaxed">
                        {addr.line1}
                        {addr.line2 ? `, ${addr.line2}` : ''}
                        <br />
                        {addr.city}, {addr.state} - {addr.pincode}
                        <br />
                        Mobile: {addr.phone}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="bg-white border border-[#000731]/10 rounded-sm p-6 lg:p-8 shadow-sm space-y-6">
                <h2 className="font-serif text-xl font-medium text-[#000731] border-b border-[#000731]/10 pb-3">
                  Patron Identity &amp; Skin Profile
                </h2>
                {!customer ? (
                  <p className="text-sm text-[#5A5D6B]">
                    {searchedQuery
                      ? 'No registered patron profile found for this query.'
                      : 'Enter your order number or email above to load your profile.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-[#5A5D6B]">
                    <div>
                      <label className="block uppercase tracking-wider font-semibold text-[#000731] mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        disabled
                        value={customer.fullName}
                        className="w-full bg-[#FAF8F5] border border-[#000731]/10 p-2.5 rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="block uppercase tracking-wider font-semibold text-[#000731] mb-1">
                        Primary Skin Concern
                      </label>
                      <input
                        type="text"
                        disabled
                        value={customer.skinConcern || 'Not recorded'}
                        className="w-full bg-[#FAF8F5] border border-[#000731]/10 p-2.5 rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="block uppercase tracking-wider font-semibold text-[#000731] mb-1">
                        Email
                      </label>
                      <input
                        type="text"
                        disabled
                        value={customer.email}
                        className="w-full bg-[#FAF8F5] border border-[#000731]/10 p-2.5 rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="block uppercase tracking-wider font-semibold text-[#000731] mb-1">
                        Phone
                      </label>
                      <input
                        type="text"
                        disabled
                        value={customer.phone}
                        className="w-full bg-[#FAF8F5] border border-[#000731]/10 p-2.5 rounded-sm"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
