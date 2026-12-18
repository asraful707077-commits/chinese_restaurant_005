import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Minus, Plus, Trash2, X } from 'lucide-react';
import type { CartItem, Order, RestaurantSettings, UserProfile } from '../types';
import { apiRequest, formatMoney } from '../lib/api';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  settings: RestaurantSettings;
  user: UserProfile | null;
  token: string | null;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemove: (cartKey: string) => void;
  onClearCart: () => void;
  onOrderCreated: (order: Order) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  items,
  settings,
  user,
  token,
  onUpdateQty,
  onRemove,
  onClearCart,
  onOrderCreated,
}) => {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; description: string } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState(
    user?.addresses[0]
      ? `${user.addresses[0].street}${user.addresses[0].apartment ? `, ${user.addresses[0].apartment}` : ''}, ${user.addresses[0].city}, ${user.addresses[0].postalCode}`
      : ''
  );
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'apple_pay' | 'pay_at_pickup'>('card');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const subtotal = Number(
    items
      .reduce((sum, item) => {
        const optDelta = item.selectedOptions.reduce((s, o) => s + o.priceDelta, 0);
        return sum + (item.product.price + optDelta) * item.quantity;
      }, 0)
      .toFixed(2)
  );
  const discount = appliedCoupon ? Math.min(subtotal, appliedCoupon.discount) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const deliveryFee =
    fulfillmentType === 'delivery' && subtotal > 0 && discountedSubtotal < settings.freeDeliveryThreshold
      ? settings.deliveryFee
      : 0;
  const tax = Number((discountedSubtotal * settings.taxRate).toFixed(2));
  const total = Number((discountedSubtotal + deliveryFee + tax).toFixed(2));

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponError('');
    try {
      const res = await apiRequest<{ code: string; discount: number; description: string }>('/api/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      setAppliedCoupon(res);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err instanceof Error ? err.message : 'Unable to apply code.');
    }
  };

  const handleCheckoutOpen = () => {
    if (user) {
      if (!customerName) setCustomerName(user.name);
      if (!customerEmail) setCustomerEmail(user.email);
      if (!customerPhone) setCustomerPhone(user.phone);
      if (!deliveryAddress && user.addresses[0]) {
        const a = user.addresses[0];
        setDeliveryAddress(`${a.street}${a.apartment ? `, ${a.apartment}` : ''}, ${a.city}, ${a.postalCode}`);
      }
    }
    setStep('checkout');
  };

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');
    setSubmitting(true);
    try {
      const created = await apiRequest<Order>('/api/orders', {
        method: 'POST',
        token,
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          fulfillmentType,
          deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress : undefined,
          couponCode: appliedCoupon?.code,
          paymentMethod,
          notes: notes.trim() || undefined,
          items: items.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
            selectedOptions: i.selectedOptions.map((o) => ({ group: o.group, label: o.label })),
            note: i.note || undefined,
          })),
        }),
      });
      setConfirmedOrder(created);
      setStep('confirmed');
      onClearCart();
      onOrderCreated(created);
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Order submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    onClose();
    if (step === 'confirmed') {
      window.setTimeout(() => {
        setStep('bag');
        setConfirmedOrder(null);
        setAppliedCoupon(null);
        setCouponInput('');
      }, 250);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
          onClick={handleClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col rounded-l-[36px] border-l border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] shadow-2xl overflow-hidden"
            aria-label="Order bag"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-medium">
                  {step === 'bag' ? 'Your Table Bag' : step === 'checkout' ? 'Checkout' : 'Order Confirmed'}
                </h2>
                <p className="text-xs text-[var(--ink-muted)]">
                  {step === 'bag'
                    ? `${items.reduce((s, i) => s + i.quantity, 0)} selected dishes`
                    : step === 'checkout'
                    ? 'Totals verified by the kitchen on submit'
                    : confirmedOrder?.orderNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close bag"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-surface)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-on-primary)] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {step === 'confirmed' && confirmedOrder ? (
                <div className="py-6">
                  <div className="inline-flex h-11 w-11 items-center justify-center bg-[var(--accent-primary)] text-[var(--accent-on-primary)]">
                    <Check className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-3xl font-medium">
                    Thank you, {confirmedOrder.customerName.split(' ')[0]}.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    Your order <span className="font-mono-tabular font-medium">{confirmedOrder.orderNumber}</span> is now in our kitchen queue for{' '}
                    {confirmedOrder.fulfillmentType === 'delivery' ? 'courtyard delivery' : 'concierge pickup'}.
                  </p>

                  <div className="mt-6 border-y border-[var(--border-hairline)] py-4 space-y-2 text-xs">
                    {confirmedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between gap-4">
                        <span className="text-[var(--ink-secondary)]">
                          {item.quantity} × {item.name}
                        </span>
                        <span className="font-mono-tabular">
                          {formatMoney(item.price * item.quantity, settings.currencySymbol)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 space-y-1.5 text-xs">
                    <div className="flex justify-between font-medium text-sm text-[var(--ink-primary)]">
                      <span>Total Paid</span>
                      <span className="font-mono-tabular">{formatMoney(confirmedOrder.total, settings.currencySymbol)}</span>
                    </div>
                    <p className="text-[var(--ink-muted)]">
                      Receipt sent to {confirmedOrder.customerEmail}
                    </p>
                  </div>
                </div>
              ) : items.length === 0 ? (
                <div className="py-20 text-center">
                  <p className="font-display text-2xl text-[var(--ink-primary)]">Your bag is quiet.</p>
                  <p className="mt-2 text-sm text-[var(--ink-muted)]">
                    Select dumplings, broths, or tea pairings from our seasonal menu.
                  </p>
                </div>
              ) : step === 'bag' ? (
                <div className="space-y-6">
                  {/* Fulfillment toggle */}
                  <div className="grid grid-cols-2 rounded-full border border-[var(--border-hairline)] p-1 bg-[var(--bg-surface)]">
                    {(['delivery', 'pickup'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setFulfillmentType(mode)}
                        className={`rounded-full py-2 text-xs font-medium capitalize transition-colors cursor-pointer ${
                          fulfillmentType === mode
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                            : 'text-[var(--ink-secondary)]'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>

                  {/* Items */}
                  <div className="divide-y divide-[var(--border-hairline)]">
                    {items.map((item) => {
                      const optDelta = item.selectedOptions.reduce((s, o) => s + o.priceDelta, 0);
                      const unit = item.product.price + optDelta;
                      return (
                        <div key={item.cartKey} className="py-4 flex flex-col gap-2">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-display text-lg font-medium leading-tight">{item.product.name}</p>
                              {item.selectedOptions.length > 0 && (
                                <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                                  {item.selectedOptions.map((o) => o.label).join(' · ')}
                                </p>
                              )}
                              {item.note && (
                                <p className="mt-0.5 text-[11px] italic text-[var(--ink-muted)]">Note: {item.note}</p>
                              )}
                            </div>
                            <span className="font-mono-tabular text-xs font-medium shrink-0">
                              {formatMoney(unit * item.quantity, settings.currencySymbol)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <div className="inline-flex items-center border border-[var(--border-hairline)]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.cartKey, -1)}
                                className="h-7 w-7 inline-flex items-center justify-center hover:bg-[var(--bg-surface)] cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center font-mono-tabular text-xs">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.cartKey, 1)}
                                className="h-7 w-7 inline-flex items-center justify-center hover:bg-[var(--bg-surface)] cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemove(item.cartKey)}
                              aria-label="Remove item"
                              className="text-[var(--ink-muted)] hover:text-[var(--accent-primary)] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Coupon */}
                  <div className="border-t border-[var(--border-hairline)] pt-4">
                    <label className="text-xs font-medium text-[var(--ink-primary)]">Promo code</label>
                    <div className="mt-2 flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="SUYAN15"
                        className="flex-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-mono-tabular uppercase focus:border-[var(--accent-primary)] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={applyCoupon}
                        className="rounded-full border border-[var(--border-strong)] px-5 py-2 text-xs font-medium hover:bg-[var(--bg-surface)] cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">{couponError}</p>}
                    {appliedCoupon && (
                      <p className="mt-1.5 text-xs text-[var(--accent-primary)]">
                        {appliedCoupon.code} applied · {appliedCoupon.description}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <form id="suyan-checkout-form" onSubmit={submitOrder} className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setStep('bag')}
                    className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] underline underline-offset-4 cursor-pointer"
                  >
                    ← Back to bag
                  </button>

                  <div>
                    <label className="block text-xs font-medium mb-1">Full name</label>
                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium mb-1">Email</label>
                      <input
                        required
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Phone</label>
                      <input
                        required
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                      />
                    </div>
                  </div>

                  {fulfillmentType === 'delivery' && (
                    <div>
                      <label className="block text-xs font-medium mb-1">Delivery address</label>
                      <input
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Street, apartment, city, postal code"
                        className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium mb-1.5">Payment method</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'card' as const, label: 'Card' },
                        { id: 'apple_pay' as const, label: 'Apple Pay' },
                        { id: 'pay_at_pickup' as const, label: 'At Desk' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id)}
                          className={`border py-2 text-xs font-medium cursor-pointer transition-colors ${
                            paymentMethod === m.id
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-tint)] text-[var(--accent-primary)]'
                              : 'border-[var(--border-hairline)] text-[var(--ink-secondary)]'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                    <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
                      Simulated payment settlement for demo ordering. Prices and discounts are verified server-side.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Courier / kitchen instructions</label>
                    <input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      maxLength={300}
                      placeholder="Gate code, utensils, chili oil on side..."
                      className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  </div>

                  {checkoutError && (
                    <p className="text-xs text-rose-600 dark:text-rose-400">{checkoutError}</p>
                  )}
                </form>
              )}
            </div>

            {/* Footer totals */}
            {items.length > 0 && step !== 'confirmed' && (
              <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-5 space-y-2 text-xs">
                <div className="flex justify-between text-[var(--ink-secondary)]">
                  <span>Subtotal</span>
                  <span className="font-mono-tabular">{formatMoney(subtotal, settings.currencySymbol)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[var(--accent-primary)]">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span className="font-mono-tabular">-{formatMoney(discount, settings.currencySymbol)}</span>
                  </div>
                )}
                {fulfillmentType === 'delivery' && (
                  <div className="flex justify-between text-[var(--ink-secondary)]">
                    <span>Delivery</span>
                    <span className="font-mono-tabular">
                      {deliveryFee === 0 ? 'Complimentary' : formatMoney(deliveryFee, settings.currencySymbol)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[var(--ink-secondary)]">
                  <span>Estimated tax</span>
                  <span className="font-mono-tabular">{formatMoney(tax, settings.currencySymbol)}</span>
                </div>
                <div className="flex justify-between border-t border-[var(--border-hairline)] pt-2 text-sm font-medium text-[var(--ink-primary)]">
                  <span>Total</span>
                  <span className="font-mono-tabular">{formatMoney(total, settings.currencySymbol)}</span>
                </div>

                {step === 'bag' ? (
                  <button
                    type="button"
                    onClick={handleCheckoutOpen}
                    className="mt-3 w-full rounded-full bg-[var(--accent-primary)] py-3.5 text-sm font-medium text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
                  >
                    Proceed to Checkout
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="suyan-checkout-form"
                    disabled={submitting}
                    className="mt-3 w-full rounded-full bg-[var(--accent-primary)] py-3.5 text-sm font-medium text-[var(--accent-on-primary)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting ? 'Confirming with kitchen...' : `Place Order · ${formatMoney(total, settings.currencySymbol)}`}
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
