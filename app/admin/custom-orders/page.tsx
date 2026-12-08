'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  ExternalLink,
  CheckCircle2,
  Image as ImageIcon,
  Calendar,
  Phone,
  Mail,
} from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending Review' },
  { value: 'accepted', label: 'Accepted (Customer Can Pay)' },
  { value: 'quoted', label: 'Quoted (Awaiting Payment)' },
  { value: 'in_progress', label: 'Paid / In Production' },
  { value: 'completed', label: 'Completed' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  accepted: 'bg-emerald-100 text-emerald-800',
  quoted: 'bg-purple-100 text-purple-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-emerald-200 text-emerald-900',
  rejected: 'bg-rose-100 text-rose-800',
  cancelled: 'bg-slate-200 text-slate-700',
};

export default function AdminCustomOrdersPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeRequest, setActiveRequest] = useState<any | null>(null);

  // Quote & Status form state
  const [quoteAmount, setQuoteAmount] = useState<number>(2499);
  const [adminNotes, setAdminNotes] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('accepted');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const fetchRequests = () => {
    setLoading(true);
    fetch('/api/custom-orders', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (data.customOrders) setRequests(data.customOrders);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const openModal = (req: any) => {
    setActiveRequest(req);
    const normalized = String(req.status || 'pending').toLowerCase();
    setSelectedStatus(normalized === 'pending' ? 'accepted' : normalized);
    setQuoteAmount(req.quotationAmount || req.quotation?.quoteAmount || 2499);
    setAdminNotes(
      req.cleanAdminNotes ||
        req.adminNotes ||
        `Handmade ${req.productType} (${req.preferredColors || 'requested colors'}). Ready for crafting upon payment.`
    );
  };

  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRequest) return;

    setSaving(true);
    try {
      const res = await fetch('/api/custom-orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeRequest.id,
          status: selectedStatus,
          adminNotes,
          quotation: {
            quoteAmount: Number(quoteAmount),
            breakdown: adminNotes,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(data.message || 'Failed to update custom order.');
        setSaving(false);
        return;
      }
      setActiveRequest(null);
      setFeedback(`Updated #${activeRequest.requestNumber} (${selectedStatus.replace(/_/g, ' ')})`);
      setTimeout(() => setFeedback(''), 4000);
      fetchRequests();
    } catch {
      alert('Network error updating custom order.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
          Custom Crochet Requests & Quotation Studio
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          View full customer specifications, inspect uploaded reference photos, set quote price, and update status.
        </p>
      </div>

      {feedback && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{feedback}</span>
        </div>
      )}

      {/* REQUESTS TABLE */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-5">Request ID</th>
                <th className="py-3 px-5">Customer</th>
                <th className="py-3 px-5">Creation & Photo</th>
                <th className="py-3 px-5">Specs & Target Date</th>
                <th className="py-3 px-5">Quote (₹)</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Loading custom orders...
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No custom crochet requests yet.
                  </td>
                </tr>
              ) : (
                requests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-5 font-bold text-slate-900 whitespace-nowrap">
                      #{req.requestNumber}
                    </td>

                    <td className="py-4 px-5">
                      <p className="font-semibold text-slate-900">{req.customerName}</p>
                      <p className="text-[11px] text-slate-400">{req.email}</p>
                      <p className="text-[11px] text-slate-400">{req.phone}</p>
                    </td>

                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        {req.referenceImages && req.referenceImages.length > 0 ? (
                          <img
                            src={req.referenceImages[0]}
                            alt="Ref"
                            className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-purple-900">{req.productType}</p>
                          <p className="text-[11px] text-slate-500 line-clamp-2 max-w-xs">{req.description}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      <p className="font-medium text-slate-800">{req.preferredColors}</p>
                      <span className="text-[11px] text-slate-500 block">
                        Qty: {req.quantity} • {req.preferredSize}
                      </span>
                      <span className="text-[11px] text-purple-700 font-medium block">
                        Target: {req.requiredDeliveryDate}
                      </span>
                    </td>

                    <td className="py-4 px-5">
                      {req.quotationAmount ? (
                        <div>
                          <span className="font-bold text-emerald-800 text-sm">
                            ₹{Number(req.quotationAmount).toLocaleString('en-IN')}
                          </span>
                          {req.isPaid && (
                            <span className="block text-[10px] font-bold text-emerald-700">✓ PAID</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded text-[10px]">
                          Awaiting Quote
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          STATUS_BADGE[req.status] || 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {String(req.status || 'pending').replace(/_/g, ' ')}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-right">
                      <button
                        onClick={() => openModal(req)}
                        className="px-3.5 py-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shadow-xs whitespace-nowrap"
                      >
                        View Details & Update
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FULL DETAILS & STATUS/QUOTE MODAL */}
      {activeRequest && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="font-serif font-bold text-lg text-slate-900">
                  Custom Order Details: #{activeRequest.requestNumber}
                </h3>
                <p className="text-xs text-slate-500">
                  Submitted on {new Date(activeRequest.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                </p>
              </div>
              <button onClick={() => setActiveRequest(null)}>
                <X className="w-5 h-5 text-slate-400 hover:text-slate-600" />
              </button>
            </div>

            {/* FULL CUSTOMER & CREATION BRIEF */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="font-bold text-slate-900 uppercase tracking-wider text-[10px]">Customer Info</p>
                <p className="font-semibold text-slate-900">{activeRequest.customerName}</p>
                <p className="flex items-center gap-1.5 text-slate-600">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> {activeRequest.email}
                </p>
                <p className="flex items-center gap-1.5 text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {activeRequest.phone || 'Not provided'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="font-bold text-slate-900 uppercase tracking-wider text-[10px]">Specifications</p>
                <p><strong>Type:</strong> {activeRequest.productType}</p>
                <p><strong>Colors:</strong> {activeRequest.preferredColors}</p>
                <p><strong>Size / Qty:</strong> {activeRequest.preferredSize} • Qty: {activeRequest.quantity}</p>
                <p><strong>Budget:</strong> {activeRequest.budgetRange || 'Flexible'}</p>
                <p className="flex items-center gap-1 text-purple-800 font-semibold">
                  <Calendar className="w-3.5 h-3.5" /> Target Date: {activeRequest.requiredDeliveryDate}
                </p>
              </div>
            </div>

            {/* FULL DESCRIPTION & NOTES */}
            <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200 text-xs space-y-2">
              <p className="font-bold text-purple-900">Customer Description & Brief</p>
              <p className="text-slate-800 whitespace-pre-wrap leading-relaxed">{activeRequest.description}</p>
              {activeRequest.additionalNotes && (
                <p className="text-slate-700 pt-2 border-t border-purple-200/70">
                  <strong>Additional Notes / Gift Message:</strong> {activeRequest.additionalNotes}
                </p>
              )}
            </div>

            {/* CONFIRMED DELIVERY ADDRESS (IF PAID) */}
            {activeRequest.deliveryAddress && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs space-y-1.5">
                <p className="font-bold text-emerald-900 uppercase tracking-wider text-[10px]">
                  Confirmed Delivery Address & Payment
                </p>
                <p className="text-emerald-950 font-medium">{activeRequest.deliveryAddress}</p>
                {activeRequest.deliveryNote && (
                  <p className="text-emerald-800">
                    <strong>Delivery Note:</strong> {activeRequest.deliveryNote}
                  </p>
                )}
                {activeRequest.razorpayPaymentId && (
                  <p className="text-emerald-800 font-mono text-[11px]">
                    Razorpay Txn ID: {activeRequest.razorpayPaymentId}
                  </p>
                )}
              </div>
            )}

            {/* REFERENCE IMAGE PREVIEW */}
            {activeRequest.referenceImages && activeRequest.referenceImages.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-800">Uploaded Reference Photo</span>
                  <a
                    href={activeRequest.referenceImages[0]}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-purple-700 hover:underline font-semibold flex items-center gap-1"
                  >
                    Open Full Size <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <div className="flex flex-wrap gap-3">
                  {activeRequest.referenceImages.map((imgUrl: string, i: number) => (
                    <a key={i} href={imgUrl} target="_blank" rel="noreferrer">
                      <img
                        src={imgUrl}
                        alt={`Reference ${i + 1}`}
                        className="w-40 h-40 object-cover rounded-2xl border border-slate-300 shadow-xs hover:opacity-90 transition-opacity"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* ADMIN STATUS & QUOTE FORM */}
            <form onSubmit={handleSaveUpdate} className="space-y-4 text-xs pt-2 border-t border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Update Status *</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-600 font-semibold"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st.value} value={st.value}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Quote Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={quoteAmount}
                    onChange={(e) => setQuoteAmount(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-600 font-bold text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Admin Notes / Quote Breakdown</label>
                <textarea
                  rows={3}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-600 resize-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveRequest(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 font-semibold"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold shadow-xs"
                >
                  {saving ? 'Saving...' : 'Save Status & Quote'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
