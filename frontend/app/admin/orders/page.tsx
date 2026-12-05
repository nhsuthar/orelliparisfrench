'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  Download,
  Truck,
  Check,
  Eye,
  ExternalLink,
  DollarSign,
  PackageCheck,
  Clock,
  AlertCircle,
  CheckCircle,
  X,
  RefreshCw,
  FileText,
  MapPin,
  Phone,
  Mail,
  User,
} from 'lucide-react';
import { StoreOrder } from '@/lib/types';
import AdminConfirmModal, { ConfirmDialogConfig } from '@/components/admin/AdminConfirmModal';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'>('ALL');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<StoreOrder | null>(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [modalNotice, setModalNotice] = useState<string | null>(null);
  const [confirmConfig, setConfirmConfig] = useState<ConfirmDialogConfig | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // Edit fields for selected modal
  const [modalOrderStatus, setModalOrderStatus] = useState<StoreOrder['orderStatus']>('PENDING');
  const [modalPaymentStatus, setModalPaymentStatus] = useState<StoreOrder['paymentStatus']>('PENDING');
  const [modalAwb, setModalAwb] = useState('');
  const [modalCourier, setModalCourier] = useState('');
  const [modalNotes, setModalNotes] = useState('');

  useEffect(() => {
    document.title = 'Orders & Consignments Management | ORELLI PARIS Maison Admin';
    fetchOrders();
  }, []);

  const fetchOrders = async (showConfirmation = false) => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/orders');
      const data = await res.json();
      if (res.ok && data.success) {
        setOrders(data.orders);
        if (showConfirmation) {
          setFeedback({
            type: 'success',
            message: `Consignments refreshed cleanly (${data.orders.length} orders synced from MySQL).`,
          });
        }
      } else {
        setFeedback({ type: 'error', message: data.error || 'Failed to load orders from database.' });
      }
    } catch (err: any) {
      console.error('Error fetching orders:', err);
      setFeedback({ type: 'error', message: err?.message || 'Network error while loading orders.' });
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = orders.reduce((acc, curr) => acc + (curr.grandTotal || 0), 0);
  const totalOrdersCount = orders.length;
  const inTransitCount = orders.filter((o) => o.orderStatus === 'SHIPPED').length;
  const deliveredCount = orders.filter((o) => o.orderStatus === 'DELIVERED').length;

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchFilter =
        filter === 'ALL' || o.orderStatus === filter;

      const matchSearch =
        o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
        o.customerName.toLowerCase().includes(search.toLowerCase()) ||
        o.customerEmail.toLowerCase().includes(search.toLowerCase()) ||
        (o.shiprocketAwb || '').toLowerCase().includes(search.toLowerCase());

      return matchFilter && matchSearch;
    });
  }, [orders, filter, search]);

  const handleOpenInspection = (ord: StoreOrder) => {
    setSelectedOrder(ord);
    setModalOrderStatus(ord.orderStatus);
    setModalPaymentStatus(ord.paymentStatus);
    setModalAwb(ord.shiprocketAwb || '');
    setModalCourier(ord.shiprocketCourier || 'BlueDart Air Express (Shiprocket)');
    setModalNotes(ord.notes || '');
    setModalNotice(null);
  };

  const performSaveModalStatus = async () => {
    if (!selectedOrder) return;
    setStatusUpdating(true);
    setConfirmBusy(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber: selectedOrder.orderNumber,
          orderStatus: modalOrderStatus,
          paymentStatus: modalPaymentStatus,
          shiprocketAwb: modalAwb,
          shiprocketCourier: modalCourier,
          notes: modalNotes,
          trackingStatus:
            modalOrderStatus === 'SHIPPED'
              ? `In Transit via ${modalCourier} (AWB: ${modalAwb})`
              : modalOrderStatus === 'DELIVERED'
              ? 'Delivered â€” Signature on delivery confirmed'
              : selectedOrder.trackingStatus,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update order.');
      }

      setFeedback({ type: 'success', message: `Order #${selectedOrder.orderNumber} updated to ${modalOrderStatus}.` });
      setModalNotice(`Saved: Order #${selectedOrder.orderNumber} updated to ${modalOrderStatus}.`);
      setSelectedOrder(data.order);
      setConfirmConfig(null);
      fetchOrders();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error updating order.' });
      setConfirmConfig(null);
    } finally {
      setStatusUpdating(false);
      setConfirmBusy(false);
    }
  };

  const handleSaveModalStatus = () => {
    if (!selectedOrder) return;
    setConfirmConfig({
      title: `Confirm Order #${selectedOrder.orderNumber} Update`,
      message: `Apply order status "${modalOrderStatus}" and payment status "${modalPaymentStatus}"?`,
      confirmLabel: 'Apply Update',
      onConfirm: performSaveModalStatus,
    });
  };

  const handleQuickStatusChange = (orderNumber: string, nextStatus: StoreOrder['orderStatus']) => {
    setConfirmConfig({
      title: `Update Order #${orderNumber}`,
      message: `Confirm changing order #${orderNumber} status to ${nextStatus}?`,
      confirmLabel: `Set ${nextStatus}`,
      onConfirm: async () => {
        setConfirmBusy(true);
        try {
          const res = await fetch('/api/admin/orders', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderNumber,
              orderStatus: nextStatus,
              paymentStatus: nextStatus === 'DELIVERED' ? 'PAID' : undefined,
            }),
          });
          const data = await res.json();
          if (!res.ok || !data.success) {
            throw new Error(data.error || 'Failed to update order status.');
          }
          setFeedback({ type: 'success', message: `Order #${orderNumber} updated to ${nextStatus}.` });
          fetchOrders();
        } catch (err: any) {
          console.error('Error updating order quick status:', err);
          setFeedback({ type: 'error', message: err?.message || 'Error updating order status.' });
        } finally {
          setConfirmBusy(false);
          setConfirmConfig(null);
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-sm border border-[#000731]/10 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B8976C] mb-1">
            <Truck className="w-4 h-4" />
            <span>Maison Order Fulfillment</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#000731]">
            Consignment &amp; Order Operations
          </h1>
          <p className="text-xs text-[#5A5D6B] mt-1">
            Reconcile payments, assign Shiprocket AWBs, update fulfillment milestones, and generate GST tax invoices.
          </p>
        </div>

        <button
          onClick={() => fetchOrders(true)}
          className="bg-white hover:bg-gray-50 border border-[#000731]/15 text-[#000731] px-4 py-2 text-xs uppercase font-semibold rounded-sm transition-colors flex items-center gap-2 shadow-xs w-fit"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#B8976C]' : ''}`} />
          <span>Refresh Consignments</span>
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
            Reconciled Gross Volume
          </span>
          <div className="text-2xl font-serif font-bold text-[#000731]">
            â‚¹{totalRevenue.toLocaleString('en-IN')}.00
          </div>
          <span className="text-[0.7rem] text-emerald-600 mt-1 block">Live settlement tally</span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-sm border border-[#000731]/10 shadow-sm">
          <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] font-semibold block mb-1">
            Total Orders
          </span>
          <div className="text-2xl font-serif font-bold text-[#000731]">{totalOrdersCount}</div>
          <span className="text-[0.7rem] text-[#5A5D6B] mt-1 block">Processed through checkout</span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-sm border border-[#000731]/10 shadow-sm">
          <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] font-semibold block mb-1">
            In Transit (Air Express)
          </span>
          <div className="text-2xl font-serif font-bold text-blue-700">{inTransitCount}</div>
          <span className="text-[0.7rem] text-[#5A5D6B] mt-1 block">Active Shiprocket AWBs</span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-sm border border-[#000731]/10 shadow-sm">
          <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] font-semibold block mb-1">
            Delivered Successfully
          </span>
          <div className="text-2xl font-serif font-bold text-emerald-700">{deliveredCount}</div>
          <span className="text-[0.7rem] text-[#5A5D6B] mt-1 block">Signature verified</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-sm border border-[#000731]/10 flex flex-col md:flex-row justify-between md:items-center gap-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {(['ALL', 'PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-sm uppercase tracking-wider transition-colors ${
                filter === s
                  ? 'bg-[#000731] text-white'
                  : 'bg-gray-100 text-[#5A5D6B] hover:bg-gray-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#8E909A] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Order #, customer, AWB..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#000731]/15 rounded-sm focus:outline-none focus:border-[#B8976C]"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-[#000731]/10 rounded-sm shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] border-b border-[#000731]/10 text-[#8E909A] uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Order Ref &amp; Date</th>
                <th className="py-3.5 px-4 font-semibold">Customer &amp; City</th>
                <th className="py-3.5 px-4 font-semibold">Items</th>
                <th className="py-3.5 px-4 font-semibold">Total Amount</th>
                <th className="py-3.5 px-4 font-semibold">Payment</th>
                <th className="py-3.5 px-4 font-semibold">Fulfillment Status</th>
                <th className="py-3.5 px-4 font-semibold">Shiprocket AWB</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#000731]/5">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[#8E909A]">
                    Loading consignments...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[#8E909A]">
                    No orders found matching filter criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => (
                  <tr key={ord.orderNumber} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#000731]">#{ord.orderNumber}</div>
                      <div className="text-[0.68rem] text-[#8E909A]">
                        {new Date(ord.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#000731]">{ord.customerName}</div>
                      <div className="text-[0.68rem] text-[#5A5D6B]">
                        {ord.shippingAddress?.city}, {ord.shippingAddress?.state}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#5A5D6B]">
                      {ord.items?.length || 0} formulation{(ord.items?.length || 0) > 1 ? 's' : ''}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#000731]">
                      â‚¹{ord.grandTotal?.toLocaleString('en-IN')}.00
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[0.65rem] font-bold uppercase tracking-wider ${
                          ord.paymentStatus === 'PAID'
                            ? 'bg-emerald-100 text-emerald-800'
                            : ord.paymentStatus === 'AWAITING_PAYMENT'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {ord.paymentStatus} ({ord.paymentMethod})
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={ord.orderStatus}
                        onChange={(e) =>
                          handleQuickStatusChange(ord.orderNumber, e.target.value as StoreOrder['orderStatus'])
                        }
                        className={`text-[0.68rem] font-bold uppercase tracking-wider px-2 py-1 rounded border cursor-pointer ${
                          ord.orderStatus === 'DELIVERED'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : ord.orderStatus === 'SHIPPED'
                            ? 'bg-blue-50 text-blue-800 border-blue-300'
                            : ord.orderStatus === 'PROCESSING'
                            ? 'bg-purple-50 text-purple-800 border-purple-300'
                            : ord.orderStatus === 'CANCELLED'
                            ? 'bg-rose-50 text-rose-800 border-rose-300'
                            : 'bg-amber-50 text-amber-800 border-amber-300'
                        }`}
                      >
                        <option value="PENDING">Pending</option>
                        <option value="PROCESSING">Processing</option>
                        <option value="SHIPPED">Shipped</option>
                        <option value="DELIVERED">Delivered</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-[#5A5D6B]">
                      {ord.shiprocketAwb ? (
                        <div className="font-mono text-[0.68rem] text-[#000731]">
                          <span>{ord.shiprocketAwb}</span>
                          <span className="block text-[0.62rem] text-[#8E909A] truncate max-w-[120px]">
                            {ord.shiprocketCourier}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#8E909A] italic text-[0.68rem]">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenInspection(ord)}
                          title="Inspect Order Details &amp; Milestone Controls"
                          className="p-1.5 text-[#000731] hover:text-[#B8976C] hover:bg-gray-100 rounded"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={`/api/invoice/${ord.orderNumber}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Download GST Tax Invoice PDF"
                          className="p-1.5 text-[#000731] hover:text-[#B8976C] hover:bg-gray-100 rounded"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Inspection & Status Modifier Modal */}
      {selectedOrder && (
        <div className="!mt-0 fixed inset-0 bg-[#000731]/75 backdrop-blur-md z-[9999] overflow-y-auto flex items-start sm:items-center justify-center p-4 sm:p-6">
          <div className="bg-white w-full max-w-2xl rounded-sm shadow-2xl p-6 sm:p-8 space-y-6 my-auto max-h-[88vh] overflow-y-auto animate-fadeIn">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#000731]/10 pb-4">
              <div>
                <span className="text-[0.68rem] uppercase tracking-wider text-[#8E909A] block font-semibold">
                  Consignment Inspection &amp; Milestone Controls
                </span>
                <h3 className="font-serif text-xl font-bold text-[#000731]">
                  Order #{selectedOrder.orderNumber}
                </h3>
                <span className="text-[0.7rem] text-[#5A5D6B]">
                  Invoice: {selectedOrder.invoiceNumber || 'INV-PENDING'} &bull; Created:{' '}
                  {new Date(selectedOrder.createdAt).toLocaleString('en-GB')}
                </span>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-[#8E909A] hover:text-[#000731]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer & Shipping Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F5] p-4 rounded border border-[#000731]/10 text-xs">
              <div>
                <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#B8976C] block mb-1">
                  Customer Identity
                </span>
                <p className="font-bold text-[#000731] flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#8E909A]" />
                  <span>{selectedOrder.customerName}</span>
                </p>
                <p className="text-[#5A5D6B] flex items-center gap-1.5 mt-0.5">
                  <Mail className="w-3.5 h-3.5 text-[#8E909A]" />
                  <span>{selectedOrder.customerEmail}</span>
                </p>
                <p className="text-[#5A5D6B] flex items-center gap-1.5 mt-0.5">
                  <Phone className="w-3.5 h-3.5 text-[#8E909A]" />
                  <span>{selectedOrder.customerPhone}</span>
                </p>
              </div>

              <div>
                <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#B8976C] block mb-1">
                  Delivery Destination
                </span>
                <p className="text-[#000731] flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#8E909A] flex-shrink-0 mt-0.5" />
                  <span>
                    {selectedOrder.shippingAddress?.line1}
                    {selectedOrder.shippingAddress?.line2 && `, ${selectedOrder.shippingAddress.line2}`}
                    <br />
                    {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} -{' '}
                    {selectedOrder.shippingAddress?.pincode}
                  </span>
                </p>
              </div>
            </div>

            {/* Order Items */}
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-[#000731] mb-2">
                Order Items ({selectedOrder.items?.length || 0})
              </h4>
              <div className="border border-[#000731]/10 divide-y divide-[#000731]/10 rounded-sm">
                {selectedOrder.items?.map((it, i) => (
                  <div key={i} className="p-3 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-medium text-[#000731]">{it.name}</span>
                      <span className="text-[#8E909A] ml-2">&times; {it.quantity}</span>
                    </div>
                    <span className="font-bold text-[#000731]">
                      â‚¹{(it.unitPrice * it.quantity).toLocaleString('en-IN')}.00
                    </span>
                  </div>
                ))}
                <div className="p-3 bg-[#FAF8F5] flex justify-between items-center text-xs font-bold text-[#000731]">
                  <span>Grand Total (Incl. GST &amp; Shipping)</span>
                  <span className="text-sm text-[#B8976C]">
                    â‚¹{selectedOrder.grandTotal?.toLocaleString('en-IN')}.00
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Status & Logistics Modifier */}
            <div className="border border-[#000731]/15 rounded p-4 space-y-4 bg-white">
              <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#B8976C] block">
                Update Order Fulfillment &amp; Consignment Status
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Order Fulfillment Milestone
                  </label>
                  <select
                    value={modalOrderStatus}
                    onChange={(e: any) => setModalOrderStatus(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded font-semibold bg-white"
                  >
                    <option value="PENDING">Pending (Awaiting Dispatch)</option>
                    <option value="PROCESSING">Processing (Formulating in Lab)</option>
                    <option value="SHIPPED">Shipped (In Transit with Courier)</option>
                    <option value="DELIVERED">Delivered (Handed to Customer)</option>
                    <option value="CANCELLED">Cancelled / Revoked</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Payment Reconciliation Status
                  </label>
                  <select
                    value={modalPaymentStatus}
                    onChange={(e: any) => setModalPaymentStatus(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded font-semibold bg-white"
                  >
                    <option value="PAID">PAID (Settled)</option>
                    <option value="AWAITING_PAYMENT">Awaiting Payment (COD / Pending)</option>
                    <option value="REFUNDED">Refunded</option>
                    <option value="FAILED">Payment Failed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Shiprocket Air AWB Tracking Code
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={modalAwb}
                      onChange={(e) => setModalAwb(e.target.value)}
                      placeholder="e.g. 14328901239"
                      className="flex-1 px-3 py-2 text-xs font-mono border border-[#000731]/15 rounded"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextAwb = `AWB_${Date.now().toString().slice(-8)}`;
                        setModalAwb(nextAwb);
                        setModalNotice(`Generated AWB ${nextAwb} â€” click Apply Status Update to save.`);
                      }}
                      className="px-2.5 py-1 text-[0.68rem] bg-gray-100 hover:bg-gray-200 text-[#000731] rounded font-semibold"
                    >
                      Gen AWB
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                    Courier Partner
                  </label>
                  <input
                    type="text"
                    value={modalCourier}
                    onChange={(e) => setModalCourier(e.target.value)}
                    placeholder="e.g. BlueDart Air Express"
                    className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#000731] mb-1">
                  Dispatch Concierge Notes
                </label>
                <input
                  type="text"
                  value={modalNotes}
                  onChange={(e) => setModalNotes(e.target.value)}
                  placeholder="e.g. Fragile glass elixir packaging with wax seal"
                  className="w-full px-3 py-2 text-xs border border-[#000731]/15 rounded"
                />
              </div>
            </div>

            {modalNotice && (
              <div className="p-2.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{modalNotice}</span>
              </div>
            )}

            {/* Actions */}
            <div className="border-t border-[#000731]/10 pt-4 flex flex-wrap items-center justify-between gap-3">
              <a
                href={`/api/invoice/${selectedOrder.orderNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#FAF8F5] hover:bg-[#B8976C] text-[#000731] border border-[#000731]/15 px-4 py-2 text-xs uppercase font-semibold rounded transition-colors flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Tax Invoice PDF</span>
              </a>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 text-xs uppercase font-semibold text-[#5A5D6B] hover:text-[#000731]"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={statusUpdating}
                  onClick={handleSaveModalStatus}
                  className="bg-[#000731] hover:bg-[#B8976C] text-white px-5 py-2 text-xs uppercase font-bold tracking-wider rounded transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{statusUpdating ? 'Saving...' : 'Apply Status Update'}</span>
                </button>
              </div>
            </div>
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
