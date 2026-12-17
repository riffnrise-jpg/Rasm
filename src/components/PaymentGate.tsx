import { useState } from 'react';
import { Check, Download, Loader2, Sparkles, X } from 'lucide-react';

export const PAYMENT_MODE: 'mock' | 'razorpay' = 'mock';

interface Props {
  name: string;
  price: number;
  onSuccess: () => void;
  onClose: () => void;
}
interface RazorpayInstance {
  open: () => void;
}
interface RazorpayConstructor {
  new (options: Record<string, unknown>): RazorpayInstance;
}

function loadRazorpay() {
  return new Promise<RazorpayConstructor | undefined>((resolve) => {
    const existing = (window as unknown as { Razorpay?: RazorpayConstructor }).Razorpay;
    if (existing) {
      resolve(existing);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve((window as unknown as { Razorpay?: RazorpayConstructor }).Razorpay);
    script.onerror = () => resolve(undefined);
    document.body.appendChild(script);
  });
}

export default function PaymentGate({ name, price, onSuccess, onClose }: Props) {
  const [status, setStatus] = useState<'payment' | 'paying' | 'success'>('payment');

  const startCheckoutOrFree = async () => {
    setStatus('paying');
    if (PAYMENT_MODE === 'mock') {
      window.setTimeout(() => {
        setStatus('success');
        onSuccess();
      }, 700);
      return;
    }
    const key = import.meta.env.VITE_RAZORPAY_KEY;
    const Razorpay = await loadRazorpay();
    if (!key || !Razorpay) {
      setStatus('payment');
      return;
    }
    new Razorpay({
      key,
      amount: price * 100,
      currency: 'INR',
      name: 'CardBharat',
      description: name,
      handler: onSuccess,
    }).open();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-5 backdrop-blur-sm">
      <div className="ornate-border relative w-full max-w-md bg-ink-800 p-7 shadow-glow-lg">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-ivory-300/60 transition-colors hover:text-ivory-100"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        {status === 'success' ? (
          <div className="py-8 text-center">
            <Check className="mx-auto h-10 w-10 text-gold-300" />
            <h2 className="mt-4 font-display text-3xl text-ivory-50">Free pass unlocked</h2>
            <p className="mt-2 font-serif text-ivory-300/70">
              Taking you to render your watermark-free HD film...
            </p>
          </div>
        ) : (
          <>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-gold-300/40 bg-gold-400/15 px-3 py-1 font-sans text-[10px] uppercase tracking-[.26em] text-gold-200">
              <Sparkles className="h-3 w-3 text-gold-300" />
              Limited-Time Free Offer
            </div>

            <h2 className="mt-4 font-display text-3xl text-ivory-50">{name}</h2>

            <div className="mt-5 space-y-3 border-y border-ivory-100/10 py-5 font-sans text-sm text-ivory-300/75">
              <div className="flex justify-between">
                <span>Full HD 1080×1920 MP4</span>
                <strong className="text-ivory-50">No watermark</strong>
              </div>
              <div className="flex items-center justify-between">
                <span>Export Access</span>
                <span className="flex items-center gap-2">
                  <span className="text-xs text-ivory-300/45 line-through">₹{price}</span>
                  <strong className="rounded-full bg-gold-400/20 px-2.5 py-0.5 text-xs uppercase tracking-wider text-gold-200">
                    Free · ₹0
                  </strong>
                </span>
              </div>
            </div>

            {PAYMENT_MODE === 'mock' && (
              <div className="mt-5 rounded-xl border border-gold-400/25 bg-ink-900/60 px-4 py-3 text-center">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[.22em] text-gold-300">
                  Special Launch Gift — 100% Free Today
                </p>
                <p className="mt-1 font-serif text-sm text-ivory-200/80">
                  Usually ₹{price}. Grab your crisp, watermark-free video ready for WhatsApp &amp; Instagram while it&apos;s free for a limited time.
                </p>
              </div>
            )}

            <button
              disabled={status === 'paying'}
              onClick={startCheckoutOrFree}
              className="btn-gold mt-6 w-full"
            >
              {status === 'paying' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Preparing Free Download...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" /> Download for Free
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
