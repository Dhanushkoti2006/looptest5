'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { siteConfig } from '@/src/config/site';
import { TAMIL_NADU_DISTRICTS } from '@/lib/delivery/tamilNaduPincodes';
import { isRazorpaySdkLoaded, loadRazorpayScript } from '@/lib/loadRazorpay';
import {
  X,
  MapPin,
  Truck,
  AlertCircle,
  Sparkles,
  Lock,
  Plus,
} from 'lucide-react';

interface DeliveryZoneInfo {
  zoneName: string;
  pincode: string;
  district?: string;
  deliveryMethod: 'local_own' | 'courier_manual';
  deliveryFee: number;
  freeAbove: number | null;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
}

interface SavedAddressItem {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
}

interface CustomOrderCheckoutModalProps {
  customOrder: any;
  onClose: () => void;
  onSuccess: (result: { orderId?: string; message?: string }) => void;
}

export default function CustomOrderCheckoutModal({
  customOrder,
  onClose,
  onSuccess,
}: CustomOrderCheckoutModalProps) {
  const { user } = useAuth();

  const getRealName = (rawName?: string, rawEmail?: string) => {
    if (!rawName) return '';
    const trimmed = rawName.trim();
    const prefix = rawEmail ? rawEmail.split('@')[0].toLowerCase() : '';
    if (prefix && trimmed.toLowerCase() === prefix) return '';
    if (trimmed.toLowerCase() === 'handmade lover') return '';
    return trimmed;
  };

  // Saved addresses
  const [savedAddresses, setSavedAddresses] = useState<SavedAddressItem[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');
  const [saveToAccount, setSaveToAccount] = useState(true);

  // Contact & delivery address fields
  const [customerName, setCustomerName] = useState(
    () =>
      getRealName(customOrder?.customerName, customOrder?.email) ||
      getRealName(user?.name, user?.email) ||
      ''
  );
  const [customerEmail, setCustomerEmail] = useState(
    customOrder?.email || user?.email || ''
  );
  const [customerPhone, setCustomerPhone] = useState(
    (customOrder?.phone || user?.phone || '').replace(/\D/g, '').slice(-10)
  );
  const [street, setStreet] = useState('');
  const [area, setArea] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Tamil Nadu');
  const [pincode, setPincode] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');

  // Zone validation
  const [zoneChecking, setZoneChecking] = useState(false);
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZoneInfo | null>(null);
  const [zoneMessage, setZoneMessage] = useState('');
  const [isUnservedPincode, setIsUnservedPincode] = useState(false);

  // Payment state
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Preload Razorpay SDK when checkout modal opens
  useEffect(() => {
    loadRazorpayScript(10000).catch(() => {});
  }, []);

  // Fetch saved addresses if logged in
  useEffect(() => {
    if (user?.id) {
      fetch('/api/addresses', { cache: 'no-store' })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.addresses) && data.addresses.length > 0) {
            setSavedAddresses(data.addresses);
            const defaultAddr =
              data.addresses.find((a: SavedAddressItem) => a.is_default) ||
              data.addresses[0];
            if (defaultAddr) {
              setSelectedAddressId(defaultAddr.id);
              applyAddress(defaultAddr);
            }
          }
        })
        .catch(() => {});
    }
  }, [user?.id]);

  const applyAddress = (addr: SavedAddressItem) => {
    const addrName = getRealName(addr.full_name, customerEmail);
    if (addrName) setCustomerName(addrName);
    if (addr.phone) setCustomerPhone(addr.phone.replace(/\D/g, '').slice(-10));
    setStreet(addr.line1 || '');
    setArea(addr.line2 || addr.city || '');
    setLandmark('');
    setCity(addr.city || '');
    setState('Tamil Nadu');
    setPincode(addr.pincode || '');
  };

  const handleSelectSavedAddress = (addr: SavedAddressItem) => {
    setSelectedAddressId(addr.id);
    applyAddress(addr);
  };

  const handleSelectNewAddress = () => {
    setSelectedAddressId('new');
    setCustomerName(
      getRealName(customOrder?.customerName, customOrder?.email) ||
        getRealName(user?.name, user?.email) ||
        ''
    );
    setCustomerPhone((customOrder?.phone || user?.phone || '').replace(/\D/g, '').slice(-10));
    setStreet('');
    setArea('');
    setLandmark('');
    setCity('');
    setState('Tamil Nadu');
    setPincode('');
  };

  // Real-time Tamil Nadu pincode verification
  useEffect(() => {
    const clean = pincode.trim().replace(/\D/g, '');
    if (clean.length === 6) {
      verifyPincode(clean);
    } else {
      setDeliveryZone(null);
      setIsUnservedPincode(false);
      setZoneMessage('');
    }
  }, [pincode]);

  const verifyPincode = async (code: string) => {
    setZoneChecking(true);
    setZoneMessage('');
    setIsUnservedPincode(false);
    try {
      const res = await fetch(`/api/delivery-zone/check?pincode=${code}`);
      const data = await res.json();
      if (data.success && data.served && data.zone) {
        setDeliveryZone(data.zone);
        setIsUnservedPincode(false);
        const methodDesc =
          data.zone.deliveryMethod === 'local_own'
            ? 'Local Hand Delivery (1–2 days)'
            : 'Express Courier Delivery (2–4 days)';
        setZoneMessage(
          `✓ Delivers to ${data.zone.district || data.zone.zoneName}, Tamil Nadu • ${methodDesc}`
        );
        if (data.district || data.zone.district) {
          setCity(data.district || data.zone.district);
        }
        if (data.city && !area) {
          setArea(data.city);
        }
        setState('Tamil Nadu');
      } else {
        setDeliveryZone(null);
        setIsUnservedPincode(true);
        setZoneMessage(data.message || 'Sorry, we currently deliver only within Tamil Nadu.');
      }
    } catch {
      setDeliveryZone(null);
      setIsUnservedPincode(false);
      setZoneMessage('Could not verify PIN code. Please check connection.');
    } finally {
      setZoneChecking(false);
    }
  };

  // Field validations
  const cleanPhone = customerPhone.trim().replace(/\D/g, '');
  const isNameValid = customerName.trim().length >= 3;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim());
  const isPhoneValid = /^[6-9]\d{9}$/.test(cleanPhone);
  const isStreetValid = street.trim().length >= 5;
  const isAreaValid = area.trim().length >= 2;
  const isCityValid = city.trim().length >= 2;
  const isPincodeValid = !isUnservedPincode && deliveryZone !== null && pincode.trim().length === 6;

  const isFormValid =
    isNameValid &&
    isEmailValid &&
    isPhoneValid &&
    isStreetValid &&
    isAreaValid &&
    isCityValid &&
    isPincodeValid;

  // Totals (Standard ₹60 delivery fee under ₹999, FREE ₹999+)
  const quoteAmount = Number(customOrder?.quotationAmount || 0);
  const deliveryFee = quoteAmount >= 999 ? 0 : 60;
  const totalPayable = quoteAmount + deliveryFee;

  const handleSubmitAndPay = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isNameValid) {
      setErrorMessage('Please enter a valid Full Name (minimum 3 characters).');
      return;
    }
    if (!isEmailValid) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!isPhoneValid) {
      setErrorMessage('Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }
    if (!isPincodeValid) {
      setErrorMessage(zoneMessage || 'Sorry, we currently deliver only within Tamil Nadu.');
      return;
    }
    if (!isStreetValid) {
      setErrorMessage('Please enter Flat / House No. / Building / Street (minimum 5 characters).');
      return;
    }
    if (!isAreaValid) {
      setErrorMessage('Please enter Area / Locality / Village.');
      return;
    }
    if (!isCityValid) {
      setErrorMessage('Please enter or select your City / District in Tamil Nadu.');
      return;
    }

    setIsProcessing(true);

    const shippingPayload = {
      name: customerName.trim(),
      email: customerEmail.trim(),
      phone: cleanPhone,
      street: street.trim(),
      area: area.trim(),
      landmark: landmark.trim(),
      line1: street.trim(),
      line2: area.trim() + (landmark.trim() ? `, ${landmark.trim()}` : ''),
      city: city.trim(),
      state: 'Tamil Nadu',
      pincode: pincode.trim(),
    };

    try {
      // Save address to account if checked
      if (user?.id && selectedAddressId === 'new' && saveToAccount) {
        fetch('/api/addresses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: shippingPayload.name,
            phone: cleanPhone,
            line1: shippingPayload.line1,
            line2: shippingPayload.line2,
            city: shippingPayload.city,
            state: 'Tamil Nadu',
            pincode: shippingPayload.pincode,
            isDefault: savedAddresses.length === 0,
          }),
        }).catch(() => {});
      }

      // 1. Create Razorpay Order on server with delivery details
      const createRes = await fetch('/api/custom-orders/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_order',
          customOrderId: customOrder.id,
          userId: user?.id,
          customerName: shippingPayload.name,
          customerEmail: shippingPayload.email,
          customerPhone: cleanPhone,
          customerNote: deliveryNote.trim(),
          shippingAddress: shippingPayload,
        }),
      });

      const createData = await createRes.json();
      if (!createRes.ok || !createData.success) {
        setErrorMessage(createData.message || 'Unable to initiate payment.');
        setIsProcessing(false);
        return;
      }

      const rzpKey = String(createData.key || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '').trim();
      if (!rzpKey || rzpKey === 'rzp_test_placeholder') {
        setErrorMessage(
          'Razorpay key (NEXT_PUBLIC_RAZORPAY_KEY_ID) is missing or not loaded on this environment.'
        );
        setIsProcessing(false);
        return;
      }

      // Ensure Razorpay script is loaded (wait up to 10s cleanly)
      const sdkResult = isRazorpaySdkLoaded()
        ? { loaded: true as const }
        : await loadRazorpayScript(10000);

      const rzp = typeof window !== 'undefined' ? (window as any).Razorpay : null;
      const isSandboxDev =
        process.env.NODE_ENV !== 'production' && rzpKey.startsWith('rzp_test_');

      if (sdkResult.loaded && rzp) {
        const options: any = {
          key: rzpKey,
          amount: createData.amount,
          currency: createData.currency || 'INR',
          name: 'Loop & Love Crochet',
          description: `Custom Order #${customOrder.requestNumber}`,
          image:
            typeof window !== 'undefined'
              ? `${window.location.origin}/images/loop-and-love-logo.jpg`
              : '/images/loop-and-love-logo.jpg',
          handler: async (response: any) => {
            try {
              const verifyRes = await fetch('/api/custom-orders/pay', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: 'verify_payment',
                  customOrderId: customOrder.id,
                  userId: user?.id,
                  customerName: shippingPayload.name,
                  customerEmail: shippingPayload.email,
                  customerPhone: cleanPhone,
                  customerNote: deliveryNote.trim(),
                  shippingAddress: shippingPayload,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              });
              const verifyData = await verifyRes.json();
              if (verifyRes.ok && verifyData.success) {
                onSuccess({
                  orderId: verifyData.orderId,
                  message: verifyData.message,
                });
              } else {
                setErrorMessage(verifyData.message || 'Payment verification failed.');
                setIsProcessing(false);
              }
            } catch {
              setErrorMessage('Error verifying payment. Please contact support.');
              setIsProcessing(false);
            }
          },
          modal: {
            ondismiss: () => {
              setIsProcessing(false);
            },
          },
          prefill: {
            name: shippingPayload.name,
            email: shippingPayload.email,
            contact: cleanPhone,
          },
          theme: { color: '#9D7BB0' },
        };

        if (createData.razorpayOrderId) options.order_id = createData.razorpayOrderId;
        try {
          const rzpInstance = new rzp(options);
          rzpInstance.on('payment.failed', (resp: any) => {
            setErrorMessage(`Payment failed: ${resp.error?.description || 'Transaction declined'}`);
            setIsProcessing(false);
          });
          rzpInstance.open();
        } catch (openErr: any) {
          setErrorMessage('Could not open Razorpay checkout: ' + (openErr?.message || 'Please retry.'));
          setIsProcessing(false);
        }
      } else if (isSandboxDev) {
        // Local dev test fallback when Razorpay script is unavailable
        const verifyRes = await fetch('/api/custom-orders/pay', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'verify_payment',
            customOrderId: customOrder.id,
            userId: user?.id,
            customerName: shippingPayload.name,
            customerEmail: shippingPayload.email,
            customerPhone: cleanPhone,
            customerNote: deliveryNote.trim(),
            shippingAddress: shippingPayload,
            razorpayPaymentId: `pay_sim_${Date.now()}`,
            razorpaySignature: `sig_sim_${Date.now()}`,
          }),
        });
        const verifyData = await verifyRes.json();
        if (verifyRes.ok && verifyData.success) {
          onSuccess({
            orderId: verifyData.orderId,
            message: verifyData.message,
          });
        } else {
          setErrorMessage(verifyData.message || 'Payment verification failed.');
          setIsProcessing(false);
        }
      } else {
        const reasonMsg =
          !sdkResult.loaded && sdkResult.reason === 'script_blocked'
            ? 'Could not load Razorpay script (checkout.razorpay.com). Please disable ad-blockers, Private DNS, or network blockers and retry.'
            : 'Razorpay checkout timed out waiting for checkout.razorpay.com. Please check your internet connection and retry.';
        setErrorMessage(reasonMsg);
        setIsProcessing(false);
      }
    } catch {
      setErrorMessage('Network error initiating checkout. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-8 space-y-5 max-h-[92vh] overflow-y-auto shadow-cozy-lg border border-canvas-border">
        {/* HEADER */}
        <div className="flex items-start justify-between pb-3 border-b border-canvas-border">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-500">
              Complete Custom Order • #{customOrder.requestNumber}
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-brand-900 mt-0.5">
              Delivery Address & Payment
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {customOrder.productType} • Quoted ₹{quoteAmount.toLocaleString('en-IN')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="p-1.5 rounded-full hover:bg-canvas-subtle text-gray-400 hover:text-brand-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-2xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmitAndPay} className="space-y-5 text-xs">
          {/* SAVED ADDRESSES (IF LOGGED IN) */}
          {savedAddresses.length > 0 && (
            <div className="space-y-2.5">
              <p className="font-bold text-gray-700">Choose from your saved addresses:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {savedAddresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  return (
                    <div
                      key={addr.id}
                      onClick={() => handleSelectSavedAddress(addr)}
                      className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-brand-600 bg-brand-50/70 ring-1 ring-brand-400'
                          : 'border-canvas-border hover:border-brand-300 bg-canvas-subtle/40'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          checked={isSelected}
                          onChange={() => handleSelectSavedAddress(addr)}
                          className="accent-brand-600"
                        />
                        <span className="font-bold text-brand-900">{addr.full_name}</span>
                      </div>
                      <p className="text-[11px] text-gray-600 mt-1 pl-5 line-clamp-1">{addr.line1}</p>
                      <p className="text-[11px] text-gray-500 pl-5 font-mono">
                        {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={handleSelectNewAddress}
                className={`text-xs font-semibold px-3.5 py-2 rounded-xl border inline-flex items-center gap-1.5 ${
                  selectedAddressId === 'new'
                    ? 'border-brand-600 bg-brand-50 text-brand-800 font-bold'
                    : 'border-canvas-border text-gray-700 hover:bg-canvas-subtle'
                }`}
              >
                <Plus className="w-3.5 h-3.5" /> Deliver to a different address
              </button>
            </div>
          )}

          {/* CONTACT INFO */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="font-bold text-gray-700 block mb-1">
                Full Name * <span className="font-normal text-gray-400">(min. 3 chars)</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Priya Sharma"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full p-2.5 bg-canvas-subtle border border-canvas-border rounded-xl focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="font-bold text-gray-700 block mb-1">Email Address *</label>
              <input
                type="email"
                required
                placeholder="e.g. priya@example.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full p-2.5 bg-canvas-subtle border border-canvas-border rounded-xl focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-bold text-gray-700 block mb-1">
                Mobile Number * <span className="font-normal text-gray-400">(10 digits starting with 6–9)</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500 font-bold">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="9876543210"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full p-2.5 pl-11 bg-canvas-subtle border border-canvas-border rounded-xl focus:outline-none focus:border-brand-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* DELIVERY ADDRESS FIELDS (ALWAYS VISIBLE WHEN NEW OR NO SAVED ADDRESSES, OR EDITABLE) */}
          <div className="space-y-3.5 pt-2 border-t border-canvas-border">
            <div className="flex items-center justify-between">
              <span className="font-bold text-gray-700">Shipping Address (Tamil Nadu Only)</span>
              <span className="text-[11px] font-semibold text-brand-600 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> PIN Verified
              </span>
            </div>

            {/* PIN CODE */}
            <div>
              <label className="font-bold text-gray-700 block mb-1">
                PIN Code (6 digits) *
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="e.g. 600001, 641001"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  className={`w-full p-2.5 bg-canvas-subtle border rounded-xl focus:outline-none font-mono ${
                    isUnservedPincode
                      ? 'border-red-400 focus:border-red-500'
                      : deliveryZone
                      ? 'border-emerald-500 focus:border-emerald-600'
                      : 'border-canvas-border focus:border-brand-500'
                  }`}
                />
                {zoneChecking && (
                  <span className="absolute right-3 top-2.5 text-xs text-gray-400 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 animate-spin text-brand-500" /> Checking...
                  </span>
                )}
              </div>

              {zoneMessage && (
                <div
                  className={`mt-2 p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                    isUnservedPincode
                      ? 'bg-rose-50 border border-rose-200 text-rose-800'
                      : 'bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium'
                  }`}
                >
                  {isUnservedPincode ? (
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  ) : (
                    <Truck className="w-4 h-4 shrink-0 text-emerald-600" />
                  )}
                  <span>{zoneMessage}</span>
                </div>
              )}
            </div>

            {/* STREET */}
            <div>
              <label className="font-bold text-gray-700 block mb-1">
                Flat / House No. / Building / Street * <span className="font-normal text-gray-400">(min. 5 chars)</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Door No. 12, Lotus Apartments, 1st Cross Street"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="w-full p-2.5 bg-canvas-subtle border border-canvas-border rounded-xl focus:outline-none focus:border-brand-500"
              />
            </div>

            {/* AREA & LANDMARK */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Area / Locality / Village *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. T. Nagar / Peelamedu"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full p-2.5 bg-canvas-subtle border border-canvas-border rounded-xl focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Landmark (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Near Murugan Temple"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  className="w-full p-2.5 bg-canvas-subtle border border-canvas-border rounded-xl focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            {/* CITY & STATE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="font-bold text-gray-700 block mb-1">City / Town / District *</label>
                <input
                  type="text"
                  required
                  list="custom-tn-districts"
                  placeholder="Select or enter district"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full p-2.5 bg-canvas-subtle border border-canvas-border rounded-xl focus:outline-none focus:border-brand-500"
                />
                <datalist id="custom-tn-districts">
                  {TAMIL_NADU_DISTRICTS.map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">State (Locked) *</label>
                <input
                  type="text"
                  readOnly
                  value={state || 'Tamil Nadu'}
                  className="w-full p-2.5 bg-gray-100 border border-gray-300 text-gray-700 font-medium rounded-xl cursor-not-allowed"
                />
              </div>
            </div>

            {/* OUTSIDE TN INSTAGRAM DM BOX */}
            <div className="p-3 rounded-2xl bg-brand-50/80 border border-brand-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <p className="text-[11px] text-brand-900 leading-relaxed">
                Outside Tamil Nadu? Send us a DM on Instagram <strong>{siteConfig.instagramHandle}</strong> with your request ID <strong>#{customOrder.requestNumber}</strong>!
              </p>
              <a
                href={siteConfig.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-bold shrink-0 text-center"
              >
                DM on Instagram
              </a>
            </div>

            {/* DELIVERY NOTE */}
            <div>
              <label className="font-bold text-gray-700 block mb-1">Special Delivery Instructions (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Call on arrival or leave at reception"
                value={deliveryNote}
                onChange={(e) => setDeliveryNote(e.target.value)}
                className="w-full p-2.5 bg-canvas-subtle border border-canvas-border rounded-xl focus:outline-none focus:border-brand-500"
              />
            </div>

            {user && selectedAddressId === 'new' && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveToAccount}
                  onChange={(e) => setSaveToAccount(e.target.checked)}
                  className="accent-brand-600 rounded"
                />
                <span className="text-xs text-gray-700 font-medium">
                  Save this address to my account for future orders
                </span>
              </label>
            )}
          </div>

          {/* PAYMENT BREAKDOWN */}
          <div className="p-4 rounded-2xl bg-canvas-subtle border border-canvas-border space-y-1.5">
            <div className="flex justify-between text-gray-600">
              <span>Custom Creation Quote</span>
              <span className="font-mono font-semibold text-brand-900">
                ₹{quoteAmount.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Standard Delivery (Free on ₹999+)</span>
              <span className="font-mono font-semibold text-brand-900">
                {deliveryFee === 0 ? (
                  <span className="text-emerald-700 font-bold">FREE</span>
                ) : (
                  `₹${deliveryFee}`
                )}
              </span>
            </div>
            <div className="pt-2 border-t border-canvas-border flex justify-between items-baseline text-sm font-bold text-brand-900">
              <span>Total Payable</span>
              <span className="font-serif text-lg font-mono">
                ₹{totalPayable.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="px-5 py-3 rounded-2xl border border-canvas-border hover:bg-canvas-subtle font-semibold text-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessing || !isFormValid}
              className={`flex-1 py-3 px-6 rounded-2xl text-xs font-bold uppercase tracking-wider text-white flex items-center justify-center gap-2 transition-all ${
                isProcessing || !isFormValid
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-brand-600 hover:bg-brand-700 shadow-cozy'
              }`}
            >
              {isProcessing ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" /> Processing Razorpay...
                </>
              ) : !isFormValid ? (
                'Complete Tamil Nadu Address to Pay'
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" /> Pay ₹{totalPayable.toLocaleString('en-IN')} & Confirm Order
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
