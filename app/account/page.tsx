'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Package, MapPin, User, Download, Truck, Clock, Sparkles } from 'lucide-react';
import { ordersRepository, OrderRecord } from '@/lib/orders-repository';

export default function AccountDashboardPage() {
  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'profile'>('orders');

  // Simulated authenticated patron
  const patron = {
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    phone: '+91 98765 43210',
    memberSince: 'September 2024',
    tier: 'Maison Noir Patron (VIP 15%)',
  };

  const sampleOrders = [
    {
      orderNumber: 'OR-892104',
      date: '28 Nov 2025',
      itemsCount: 2,
      total: 3598,
      status: 'SHIPPED',
      awb: '14328901239',
      courier: 'BlueDart Air Express (Shiprocket)',
      currentStep: 3,
      items: [
        '24K Gold Radiance Elixir 15-IN-1',
        'Retinol Collagen Firming Cream',
      ],
    },
    {
      orderNumber: 'OR-781902',
      date: '14 Oct 2025',
      itemsCount: 1,
      total: 1599,
      status: 'DELIVERED',
      awb: '14328892110',
      courier: 'Delhivery Priority Air',
      currentStep: 5,
      items: ['377 Tone & Dark Spot Corrector'],
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-12 lg:py-16">
      <div className="max-w-[1240px] mx-auto px-6 lg:px-8">
        {/* Patron Banner */}
        <div className="bg-[#000731] text-white p-8 lg:p-10 rounded-sm mb-10 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-[#B8976C]">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 bg-white/10 rounded-full text-[0.65rem] uppercase tracking-widest text-[#B8976C] font-semibold mb-2">
              <Sparkles className="w-3 h-3" />
              <span>{patron.tier}</span>
            </div>
            <h1 className="font-serif text-2xl lg:text-3xl font-medium">
              Bonjour, {patron.name}
            </h1>
            <p className="text-xs text-[#CBD5E1] mt-1 font-light">
              {patron.email} &middot; Member since {patron.memberSince}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/shop"
              className="bg-[#B8976C] hover:bg-[#c9a77b] text-[#000731] px-6 py-2.5 text-xs uppercase tracking-wider font-bold rounded-sm transition-colors"
            >
              Order New Formulations
            </Link>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Navigation */}
          <div className="lg:col-span-3 space-y-2">
            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full text-left px-5 py-3.5 text-xs uppercase tracking-wider font-semibold rounded-sm flex items-center gap-3 transition-colors ${
                activeTab === 'orders'
                  ? 'bg-[#000731] text-white'
                  : 'bg-white text-[#5A5D6B] hover:bg-gray-50 border border-[#000731]/10'
              }`}
            >
              <Package className="w-4 h-4 text-[#B8976C]" />
              <span>Orders &amp; Shipments</span>
            </button>

            <button
              onClick={() => setActiveTab('addresses')}
              className={`w-full text-left px-5 py-3.5 text-xs uppercase tracking-wider font-semibold rounded-sm flex items-center gap-3 transition-colors ${
                activeTab === 'addresses'
                  ? 'bg-[#000731] text-white'
                  : 'bg-white text-[#5A5D6B] hover:bg-gray-50 border border-[#000731]/10'
              }`}
            >
              <MapPin className="w-4 h-4 text-[#B8976C]" />
              <span>Saved Addresses</span>
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full text-left px-5 py-3.5 text-xs uppercase tracking-wider font-semibold rounded-sm flex items-center gap-3 transition-colors ${
                activeTab === 'profile'
                  ? 'bg-[#000731] text-white'
                  : 'bg-white text-[#5A5D6B] hover:bg-gray-50 border border-[#000731]/10'
              }`}
            >
              <User className="w-4 h-4 text-[#B8976C]" />
              <span>Skin Profile &amp; Security</span>
            </button>
          </div>

          {/* Right Content Area */}
          <div className="lg:col-span-9 space-y-6">
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <h2 className="font-serif text-xl font-medium text-[#000731] border-b border-[#000731]/10 pb-3">
                  Consignment History &amp; Live Tracking
                </h2>

                {sampleOrders.map((ord) => (
                  <div
                    key={ord.orderNumber}
                    className="bg-white border border-[#000731]/10 rounded-sm p-6 lg:p-8 shadow-sm space-y-6"
                  >
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-[#000731]/10 pb-4">
                      <div>
                        <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] block">
                          Consignment #{ord.orderNumber}
                        </span>
                        <span className="font-serif text-base font-bold text-[#000731]">
                          Ordered on {ord.date} &middot; ₹{ord.total.toLocaleString('en-IN')}.00
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                            ord.status === 'DELIVERED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {ord.status}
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

                    {/* Shiprocket Stepper */}
                    <div className="py-2">
                      <div className="flex items-center justify-between text-xs text-[#5A5D6B] mb-2 font-medium">
                        <span>1. Order Placed</span>
                        <span>2. Packed in Paris</span>
                        <span className="font-bold text-[#000731]">3. In Transit (Shiprocket)</span>
                        <span>4. Out for Delivery</span>
                        <span>5. Delivered</span>
                      </div>
                      <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-[#B8976C] h-full rounded-full transition-all duration-500"
                          style={{
                            width:
                              ord.currentStep === 5
                                ? '100%'
                                : ord.currentStep === 3
                                ? '60%'
                                : '20%',
                          }}
                        />
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs text-[#8E909A]">
                        <span className="flex items-center gap-1.5">
                          <Truck className="w-4 h-4 text-[#B8976C]" />
                          AWB: <strong className="text-[#000731]">{ord.awb}</strong> via {ord.courier}
                        </span>
                        <span className="text-emerald-700 font-medium">
                          {ord.status === 'DELIVERED' ? 'Delivered safely' : 'Expected in 2 business days'}
                        </span>
                      </div>
                    </div>

                    {/* Products Included */}
                    <div className="border-t border-[#000731]/5 pt-4">
                      <h4 className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] font-semibold mb-2">
                        Formulations in this Parcel:
                      </h4>
                      <ul className="space-y-1">
                        {ord.items.map((item, idx) => (
                          <li key={idx} className="text-xs text-[#000731] font-medium">
                            &bull; {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="bg-white border border-[#000731]/10 rounded-sm p-6 lg:p-8 shadow-sm space-y-6">
                <h2 className="font-serif text-xl font-medium text-[#000731] border-b border-[#000731]/10 pb-3">
                  Registered Delivery Addresses
                </h2>
                <div className="border border-[#B8976C] bg-[#FAF8F5] p-5 rounded-sm relative">
                  <span className="absolute top-4 right-4 bg-[#B8976C] text-[#000731] text-[0.65rem] font-bold px-2 py-0.5 uppercase tracking-wider">
                    Default Shipping
                  </span>
                  <h4 className="font-serif font-bold text-[#000731] text-sm mb-1">
                    Primary Residence
                  </h4>
                  <p className="text-xs text-[#5A5D6B] font-light leading-relaxed">
                    B-402, Signature Towers, Sector 54<br />
                    Golf Course Road, Gurugram, Haryana - 122002<br />
                    Mobile: +91 98765 43210
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="bg-white border border-[#000731]/10 rounded-sm p-6 lg:p-8 shadow-sm space-y-6">
                <h2 className="font-serif text-xl font-medium text-[#000731] border-b border-[#000731]/10 pb-3">
                  Patron Identity &amp; Skin Profile
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-[#5A5D6B]">
                  <div>
                    <label className="block uppercase tracking-wider font-semibold text-[#000731] mb-1">
                      Primary Skin Concern
                    </label>
                    <input
                      type="text"
                      disabled
                      value="Hyperpigmentation &amp; Cellular Radiance"
                      className="w-full bg-[#FAF8F5] border border-[#000731]/10 p-2.5 rounded-sm"
                    />
                  </div>
                  <div>
                    <label className="block uppercase tracking-wider font-semibold text-[#000731] mb-1">
                      Sensitivity Profile
                    </label>
                    <input
                      type="text"
                      disabled
                      value="Normal to Sensitive (Tolerant to Retinol)"
                      className="w-full bg-[#FAF8F5] border border-[#000731]/10 p-2.5 rounded-sm"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
