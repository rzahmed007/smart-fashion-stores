import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
<<<<<<< HEAD
import { Info, Truck } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useCustomerStore } from '@/store/useCustomerStore';
import { woocommerceApi } from '@/services/woocommerceApi';
import { parseMinorUnitPrice } from '@/services/woocommerceMapper';
import {
  loadRazorpayScript,
  paymentService,
  phonepeApi,
  razorpayApi,
  type SupportedPaymentGatewayId,
} from '@/services/paymentService';
import type { OrderSummary } from '@/types';
=======
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Banknote,
  Info,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useCustomerStore } from '@/store/useCustomerStore';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { OrderSummary, SavedAddress } from '@/types';
>>>>>>> origin/Juned
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { CheckoutStepper, type CheckoutStepDef } from '@/components/checkout/CheckoutStepper';
import { FloatingInput } from '@/components/checkout/FloatingInput';
import { AddressSelectionCards } from '@/components/checkout/AddressSelectionCards';
import { CheckoutRadioCard } from '@/components/checkout/CheckoutRadioCard';
import { CheckoutOrderSummary } from '@/components/checkout/CheckoutOrderSummary';
import { CheckoutReviewStep } from '@/components/checkout/CheckoutReviewStep';
import { formatPrice } from '@/utils/format';

const FREE_SHIPPING_THRESHOLD = 2999;

const CHECKOUT_STEPS: CheckoutStepDef[] = [
  { id: 'contact', label: 'Contact' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'payment', label: 'Payment' },
  { id: 'review', label: 'Review' },
];

const COUNTRY_CODES = [
  { code: '+91', label: 'IN +91' },
  { code: '+1', label: 'US +1' },
  { code: '+44', label: 'UK +44' },
  { code: '+971', label: 'AE +971' },
];

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  line1?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  billingLine1?: string;
  billingCity?: string;
  billingPincode?: string;
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isBuyNowMode = searchParams.get('mode') === 'buy-now';
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const {
    items: cartItems,
    wcCart,
    buyNowItem,
<<<<<<< HEAD
    applyCoupon,
=======
    updateQuantity,
>>>>>>> origin/Juned
    clearCart,
    clearBuyNowItem,
    setLastOrder,
  } = useCartStore();
<<<<<<< HEAD
  const { isAuthenticated, profile, shippingAddress, fetchAddresses } = useCustomerStore();
  const [submitError, setSubmitError] = useState<string | null>(null);
=======
  const {
    isAuthenticated,
    profile,
    addresses,
    addOrder: addCustomerOrder,
  } = useCustomerStore();
>>>>>>> origin/Juned

  const checkoutItems = isBuyNowMode && buyNowItem ? [buyNowItem] : cartItems;

  // Multi-step state
  const [currentStep, setCurrentStep] = useState(0);
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const [maxCompletedStep, setMaxCompletedStep] = useState(0);

  // Step 1: Contact Information
  const [fullName, setFullName] = useState(() =>
    isAuthenticated ? profile.fullName : ''
  );
  const [email, setEmail] = useState(() => (isAuthenticated ? profile.email : ''));
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState(() =>
    isAuthenticated ? profile.phone.replace(/\D/g, '').slice(-10) : ''
  );
  const [step1Submitted, setStep1Submitted] = useState(false);

  // Step 2: Shipping Address & Delivery Option
  const defaultSavedAddr =
    isAuthenticated && addresses.length > 0
      ? addresses.find((a) => a.isDefault) ?? addresses[0]
      : null;

  const [selectedAddressId, setSelectedAddressId] = useState<string | 'new'>(() =>
    defaultSavedAddr ? defaultSavedAddr.id : 'new'
  );
  const [line1, setLine1] = useState(() => defaultSavedAddr?.line1 ?? '');
  const [line2, setLine2] = useState(() => defaultSavedAddr?.line2 ?? '');
  const [city, setCity] = useState(() => defaultSavedAddr?.city ?? '');
  const [stateName, setStateName] = useState(() => defaultSavedAddr?.state ?? '');
  const [pincode, setPincode] = useState(() => defaultSavedAddr?.pincode ?? '');
  const [country, setCountry] = useState('India');

  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billingLine1, setBillingLine1] = useState('');
  const [billingCity, setBillingCity] = useState('');
  const [billingPincode, setBillingPincode] = useState('');
  const [deliveryOption, setDeliveryOption] = useState<'standard' | 'express'>('standard');
<<<<<<< HEAD
  const [paymentMethod, setPaymentMethod] = useState<SupportedPaymentGatewayId>('cod');
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);
  const [phonepeEnabled, setPhonepeEnabled] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<{ order_id: number; order_key: string } | null>(
    null
  );
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    razorpayApi
      .getConfig()
      .then((cfg) => setRazorpayEnabled(Boolean(cfg.enabled && cfg.key_id)))
      .catch(() => setRazorpayEnabled(false));
    phonepeApi
      .getConfig()
      .then((cfg) => setPhonepeEnabled(Boolean(cfg.enabled)))
      .catch(() => setPhonepeEnabled(false));
  }, []);

  useEffect(() => {
    const raw = sessionStorage.getItem('sfs_pending_phonepe_order');
    if (!raw || searchParams.get('phonepe_return') !== '1') return;
    let parsed: { order_id: number; order_key: string } | null = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      sessionStorage.removeItem('sfs_pending_phonepe_order');
      return;
    }
    if (!parsed?.order_id || !parsed?.order_key) return;

    setIsVerifyingPayment(true);
    phonepeApi
      .getStatus(parsed)
      .then((res) => {
        if (res.is_paid) {
          sessionStorage.removeItem('sfs_pending_phonepe_order');
          const authOrder = res.order;
          const mappedOrder: OrderSummary = {
            orderId: String(authOrder?.order_number || res.order_id),
            createdAt: authOrder?.created_at || new Date().toISOString(),
            items: (authOrder?.items ?? []).map((item) => ({
              id: item.productId,
              productId: item.productId,
              slug: item.slug,
              name: item.name,
              image: item.image,
              price: item.price,
              quantity: item.quantity,
              selectedSize: 'Free Size',
              selectedColor: { name: 'Standard', hex: '#000000' },
              fabric: '',
            })),
            subtotal: authOrder?.subtotal ?? 0,
            discount: authOrder?.discount ?? 0,
            couponDiscount: 0,
            shipping: authOrder?.shipping ?? 0,
            total: authOrder?.total ?? 0,
            paymentMethod: 'sfs_phonepe',
            deliveryOption: 'standard',
            customer: authOrder?.customer ?? { fullName: '', email: '', phone: '' },
            shippingAddress: authOrder?.shipping_address ?? {
              line1: '',
              city: '',
              state: '',
              pincode: '',
            },
            mode: 'cart',
            status: 'Confirmed',
            estimatedDeliveryLabel: '3–5 Business Days',
            isDemo: false,
          };
          setLastOrder(mappedOrder);
          clearCart();
          navigate('/order-success', {
            replace: true,
            state: { order: mappedOrder },
          });
        } else {
          setPendingOrder(parsed);
          setPaymentMethod('sfs_phonepe');
          setSubmitError(
            res.status === 'FAILED'
              ? 'PhonePe payment failed. You can retry payment for your order.'
              : 'PhonePe payment is still pending. You can retry payment.'
          );
        }
      })
      .catch(() => {
        setPendingOrder(parsed);
        setSubmitError('Unable to verify PhonePe payment status. Please retry.');
      })
      .finally(() => setIsVerifyingPayment(false));
  }, [searchParams, clearCart, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      void fetchAddresses();
    }
  }, [isAuthenticated, fetchAddresses]);

  useEffect(() => {
    if (!isAuthenticated || !profile) return;
    setFullName((prev) => prev || profile.fullName || '');
    setEmail((prev) => prev || profile.email || '');
    setPhone((prev) => prev || profile.phone || shippingAddress.phone || '');
    setLine1((prev) => prev || shippingAddress.address_1 || '');
    setLine2((prev) => prev || shippingAddress.address_2 || '');
    setCity((prev) => prev || shippingAddress.city || '');
    setStateName((prev) => prev || shippingAddress.state || '');
    setPincode((prev) => prev || shippingAddress.postcode || '');
  }, [isAuthenticated, profile, shippingAddress]);

=======
  const [step2Submitted, setStep2Submitted] = useState(false);

  // Step 3: Payment & Special Instructions
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'online-demo'>('cod');
  const [notes, setNotes] = useState('');

  // Coupon & Submission State
>>>>>>> origin/Juned
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const submittedRef = useRef(false);
  const stepCardRef = useRef<HTMLDivElement>(null);

<<<<<<< HEAD
  const minorUnit = wcCart?.totals?.currency_minor_unit ?? 2;
  const subtotal = wcCart?.totals
    ? parseMinorUnitPrice(wcCart.totals.total_items, minorUnit)
    : checkoutItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
=======
  useEffect(() => {
    return () => {
      submittedRef.current = false;
    };
  }, []);

  // Pricing — single authoritative source synced with cartItems/buyNowItem & coupon/shipping
  const subtotal = checkoutItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
>>>>>>> origin/Juned
  const mrpTotal = checkoutItems.reduce(
    (sum, item) => sum + (item.originalPrice ?? item.price) * item.quantity,
    0
  );
  const catalogDiscount = Math.max(0, mrpTotal - subtotal);

<<<<<<< HEAD
  const couponDiscount = wcCart?.totals
    ? parseMinorUnitPrice(wcCart.totals.total_discount, minorUnit)
    : 0;
=======
  const couponDiscount =
    appliedCoupon === 'SMART10'
      ? Math.round(subtotal * 0.1)
      : appliedCoupon === 'FESTIVE500' && subtotal >= 4000
      ? 500
      : 0;
>>>>>>> origin/Juned

  const shippingFee = wcCart?.totals
    ? parseMinorUnitPrice(wcCart.totals.total_shipping, minorUnit)
    : deliveryOption === 'express'
      ? 299
      : subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : 150;

  const total = wcCart?.totals
    ? parseMinorUnitPrice(wcCart.totals.total_price, minorUnit)
    : Math.max(0, subtotal - couponDiscount + shippingFee);

  const availablePayments = paymentService.getAvailableMethods(
    wcCart?.payment_methods ?? ['cod'],
    razorpayEnabled,
    phonepeEnabled
  );

  const handleApplyCoupon = async () => {
    const code = couponInput.trim();
    if (!code) {
      setCouponMessage('Please enter a coupon code.');
      return;
    }
<<<<<<< HEAD
    try {
      await applyCoupon(code);
      setAppliedCoupon(code.toUpperCase());
      setCouponMessage(`Coupon ${code.toUpperCase()} applied.`);
    } catch (err) {
      setCouponMessage(err instanceof Error ? err.message : 'Invalid or expired coupon.');
    }
=======
    if (code === 'SMART10') {
      setAppliedCoupon('SMART10');
      setCouponMessage('Promo SMART10 applied — 10% catalogue privilege.');
      return;
    }
    if (code === 'FESTIVE500') {
      if (subtotal < 4000) {
        setCouponMessage('FESTIVE500 requires a subtotal of ₹4,000 or more.');
        return;
      }
      setAppliedCoupon('FESTIVE500');
      setCouponMessage('Promo FESTIVE500 applied — ₹500 privilege deducted.');
      return;
    }
    setCouponMessage('Invalid promo code. Supported demo codes: SMART10 or FESTIVE500.');
>>>>>>> origin/Juned
  };

  // Validation per section
  const isNameValid = fullName.trim().length >= 2;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const cleanPhoneDigits = phone.replace(/\D/g, '');
  const isPhoneValid =
    countryCode === '+91'
      ? /^[6-9]\d{9}$/.test(cleanPhoneDigits) || cleanPhoneDigits.length === 10
      : cleanPhoneDigits.length >= 8 && cleanPhoneDigits.length <= 12;

  const contactErrors: FormErrors = {
    fullName: !isNameValid ? 'Please enter your full name (minimum 2 characters).' : undefined,
    email: !isEmailValid ? 'Please enter a valid email address.' : undefined,
    phone: !isPhoneValid
      ? countryCode === '+91'
        ? 'Please enter a valid 10-digit Indian mobile number.'
        : 'Please enter a valid mobile number (8–12 digits).'
      : undefined,
  };

  const isLine1Valid = line1.trim().length >= 5;
  const isCityValid = city.trim().length >= 2;
  const isStateValid = stateName.trim().length >= 2;
  const isPinValid = pincode.replace(/\D/g, '').length === 6;
  const isCountryValid = country.trim().length >= 2;

  const isBillingLine1Valid = sameAsShipping || billingLine1.trim().length >= 5;
  const isBillingCityValid = sameAsShipping || billingCity.trim().length >= 2;
  const isBillingPinValid = sameAsShipping || billingPincode.replace(/\D/g, '').length === 6;

  const shippingErrors: FormErrors = {
    line1: !isLine1Valid ? 'Please enter your street address / house number.' : undefined,
    city: !isCityValid ? 'City is required.' : undefined,
    state: !isStateValid ? 'State is required.' : undefined,
    pincode: !isPinValid ? 'Enter a valid 6-digit PIN code.' : undefined,
    country: !isCountryValid ? 'Country is required.' : undefined,
    billingLine1: !isBillingLine1Valid ? 'Billing street address is required.' : undefined,
    billingCity: !isBillingCityValid ? 'Billing city is required.' : undefined,
    billingPincode: !isBillingPinValid ? 'Enter a valid 6-digit billing PIN code.' : undefined,
  };

  const hasErrors = (errObj: FormErrors) => Object.values(errObj).some(Boolean);

  const handleSelectSavedAddress = (addr: SavedAddress) => {
    setSelectedAddressId(addr.id);
    setLine1(addr.line1);
    setLine2(addr.line2 ?? '');
    setCity(addr.city);
    setStateName(addr.state);
    setPincode(addr.pincode);
    setCountry('India');
  };

  const handleSelectNewAddress = () => {
    setSelectedAddressId('new');
    setLine1('');
    setLine2('');
    setCity('');
    setStateName('');
    setPincode('');
  };

  const goToStep = (targetStep: number) => {
    setStepDirection(targetStep >= currentStep ? 1 : -1);
    setCurrentStep(targetStep);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleNextFromContact = () => {
    setStep1Submitted(true);
    if (hasErrors(contactErrors)) return;
    setMaxCompletedStep((prev) => Math.max(prev, 1));
    goToStep(1);
  };

  const handleNextFromDelivery = () => {
    setStep2Submitted(true);
    if (hasErrors(shippingErrors)) return;
    setMaxCompletedStep((prev) => Math.max(prev, 2));
    goToStep(2);
  };

  const handleNextFromPayment = () => {
    setMaxCompletedStep((prev) => Math.max(prev, 3));
    goToStep(3);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submittedRef.current || isSubmitting || checkoutItems.length === 0) return;

<<<<<<< HEAD
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    if (availablePayments.length === 0) {
      setSubmitError('No payment methods are currently enabled in WooCommerce.');
      return;
    }

    submittedRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    const nameParts = fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || fullName.trim();
    const lastName = nameParts.slice(1).join(' ') || '-';

    const shippingAddressPayload = {
      first_name: firstName,
      last_name: lastName,
      address_1: line1.trim(),
      address_2: line2.trim(),
      city: city.trim(),
      state: stateName.trim(),
      postcode: pincode.replace(/\D/g, ''),
      country: 'IN',
      phone: phone.replace(/\D/g, ''),
    };

    const billingAddressPayload = sameAsShipping
      ? { ...shippingAddressPayload, email: email.trim() }
      : {
          first_name: firstName,
          last_name: lastName,
          address_1: billingLine1.trim(),
          address_2: '',
          city: billingCity.trim(),
          state: stateName.trim(),
          postcode: billingPincode.replace(/\D/g, ''),
          country: 'IN',
          email: email.trim(),
          phone: phone.replace(/\D/g, ''),
        };

    try {
      const activeOrder =
        pendingOrder ??
        (await (async () => {
          if (isBuyNowMode && buyNowItem && (!wcCart || wcCart.items.length === 0)) {
            await woocommerceApi.addToCart(Number(buyNowItem.productId), buyNowItem.quantity);
          }
          const wcResponse = await woocommerceApi.submitCheckout({
            billing_address: billingAddressPayload,
            shipping_address: shippingAddressPayload,
            customer_note: notes.trim() || undefined,
            payment_method: paymentMethod,
          });
          return {
            order_id: wcResponse.order_id,
            order_key: wcResponse.order_key,
          };
        })());

      if (paymentMethod === 'sfs_phonepe') {
        setPendingOrder(activeOrder);
        sessionStorage.setItem('sfs_pending_phonepe_order', JSON.stringify(activeOrder));
        const returnUrl = `${window.location.origin}/checkout?phonepe_return=1`;
        const initiated = await phonepeApi.initiate({
          order_id: activeOrder.order_id,
          order_key: activeOrder.order_key,
          redirect_url: returnUrl,
        });
        window.location.assign(initiated.redirect_url);
        return;
      }

      if (paymentMethod === 'sfs_razorpay') {
        setPendingOrder(activeOrder);
        const sdkLoaded = await loadRazorpayScript();
        if (!sdkLoaded) {
          throw new Error('Unable to load Razorpay Checkout SDK. Please try again.');
        }

        const rzpOrder = await razorpayApi.createOrder(activeOrder);
        const RazorpayCtor = (window as unknown as {
          Razorpay: new (opts: Record<string, unknown>) => { open: () => void; on: (ev: string, cb: (r: unknown) => void) => void };
        }).Razorpay;

        const rzp = new RazorpayCtor({
          key: rzpOrder.key_id,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
          name: 'Smart Fashion Stores',
          description: `Order #${activeOrder.order_id}`,
          order_id: rzpOrder.razorpay_order_id,
          prefill: {
            name: fullName.trim(),
            email: email.trim(),
            contact: phone.replace(/\D/g, ''),
          },
          handler: async (response: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            setIsVerifyingPayment(true);
            try {
              await razorpayApi.verifyPayment({
                order_id: activeOrder.order_id,
                order_key: activeOrder.order_key,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
              setPendingOrder(null);
              const order: OrderSummary = {
                orderId: String(activeOrder.order_id),
                createdAt: new Date().toISOString(),
                items: checkoutItems,
                subtotal,
                discount: catalogDiscount,
                couponDiscount,
                couponCode: appliedCoupon ?? undefined,
                shipping: shippingFee,
                total,
                paymentMethod: 'sfs_razorpay',
                deliveryOption,
                customer: {
                  fullName: fullName.trim(),
                  email: email.trim(),
                  phone: phone.replace(/\D/g, ''),
                },
                shippingAddress: {
                  line1: line1.trim(),
                  line2: line2.trim() || undefined,
                  city: city.trim(),
                  state: stateName.trim(),
                  pincode: pincode.replace(/\D/g, ''),
                },
                notes: notes.trim() || undefined,
                mode: isBuyNowMode && buyNowItem ? 'buy-now' : 'cart',
                status: 'Confirmed',
                estimatedDeliveryLabel: '3–5 Business Days',
                isDemo: false,
              };
              setLastOrder(order);
              if (isBuyNowMode && buyNowItem) clearBuyNowItem();
              else clearCart();
              navigate('/order-success', { replace: true, state: { order } });
            } catch (verifyErr) {
              setSubmitError(
                verifyErr instanceof Error
                  ? verifyErr.message
                  : 'Payment verification failed. Please retry or contact support.'
              );
              submittedRef.current = false;
              setIsSubmitting(false);
            } finally {
              setIsVerifyingPayment(false);
            }
          },
          modal: {
            ondismiss: () => {
              setSubmitError('Payment was cancelled. You can retry payment for your order.');
              submittedRef.current = false;
              setIsSubmitting(false);
            },
          },
        });

        rzp.on('payment.failed', () => {
          setSubmitError('Payment failed. Please try again or choose Cash on Delivery.');
          submittedRef.current = false;
          setIsSubmitting(false);
        });

        rzp.open();
        return;
      }

      const order: OrderSummary = {
        orderId: String(activeOrder.order_id),
        createdAt: new Date().toISOString(),
        items: checkoutItems,
        subtotal,
        discount: catalogDiscount,
        couponDiscount,
        couponCode: appliedCoupon ?? undefined,
        shipping: shippingFee,
        total,
        paymentMethod: 'cod',
        deliveryOption,
        customer: {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.replace(/\D/g, ''),
        },
        shippingAddress: {
          line1: line1.trim(),
          line2: line2.trim() || undefined,
          city: city.trim(),
          state: stateName.trim(),
          pincode: pincode.replace(/\D/g, ''),
        },
        notes: notes.trim() || undefined,
        mode: isBuyNowMode && buyNowItem ? 'buy-now' : 'cart',
        status: 'Order Placed',
        estimatedDeliveryLabel: '3–5 Business Days',
        isDemo: false,
      };

      setLastOrder(order);

      if (isBuyNowMode && buyNowItem) {
        clearBuyNowItem();
      } else {
        clearCart();
      }

      navigate('/order-success', { replace: true, state: { order } });
    } catch (err) {
      submittedRef.current = false;
      setIsSubmitting(false);
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to place order. Please try again.'
      );
    }
=======
    // If user hits Enter on an earlier step, advance step safely rather than submitting prematurely
    if (currentStep === 0) {
      handleNextFromContact();
      return;
    }
    if (currentStep === 1) {
      handleNextFromDelivery();
      return;
    }
    if (currentStep === 2) {
      handleNextFromPayment();
      return;
    }

    // Defensive full validation before final order creation
    setStep1Submitted(true);
    setStep2Submitted(true);
    if (hasErrors(contactErrors)) {
      goToStep(0);
      return;
    }
    if (hasErrors(shippingErrors)) {
      goToStep(1);
      return;
    }

    submittedRef.current = true;
    setSubmissionError(null);
    setIsSubmitting(true);

    window.setTimeout(() => {
      try {
        const orderId = `SFS-${Math.floor(100000 + Math.random() * 900000)}`;
        const order: OrderSummary = {
          orderId,
          createdAt: new Date().toISOString(),
          items: checkoutItems,
          subtotal,
          discount: catalogDiscount,
          couponDiscount,
          couponCode: appliedCoupon ?? undefined,
          shipping: shippingFee,
          total,
          paymentMethod,
          deliveryOption,
          customer: {
            fullName: fullName.trim(),
            email: email.trim(),
            phone: `${countryCode} ${cleanPhoneDigits}`,
          },
          shippingAddress: {
            line1: line1.trim(),
            line2: line2.trim() || undefined,
            city: city.trim(),
            state: stateName.trim(),
            pincode: pincode.replace(/\D/g, ''),
          },
          notes: notes.trim() || undefined,
          mode: isBuyNowMode && buyNowItem ? 'buy-now' : 'cart',
          status: 'Confirmed',
          estimatedDeliveryLabel:
            deliveryOption === 'express'
              ? 'Simulated Estimate: 1–2 Business Days'
              : 'Simulated Estimate: 3–5 Business Days',
          isDemo: true,
        };

        setLastOrder(order);
        addCustomerOrder(order);

        if (isBuyNowMode && buyNowItem) {
          clearBuyNowItem();
        } else {
          clearCart();
        }

        navigate('/order-success', { state: { order }, replace: true });
      } catch {
        submittedRef.current = false;
        setIsSubmitting(false);
        setSubmissionError(
          'Unable to complete your order right now. Please verify your details and try again.'
        );
      }
    }, 450);
>>>>>>> origin/Juned
  };

  if (checkoutItems.length === 0) {
    return (
      <section className="py-16 bg-ivory min-h-[70vh]">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8 text-center">
          <div className="mx-auto max-w-lg bg-white border border-border rounded-[4px] p-8 sm:p-12">
            <h1 className="font-serif text-3xl font-medium text-ink">No items to checkout</h1>
            <p className="mt-2 font-sans text-sm text-ink-secondary">
              Add handcrafted pieces to your shopping bag or select Buy Now on any silhouette to
              begin checkout.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button asChild variant="primary">
                <Link to="/shop">Explore Collection</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/cart">View Bag</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-7 sm:py-11 bg-ivory pb-24 lg:pb-16 min-h-screen">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        {/* A. Refined Checkout Header */}
        <Breadcrumb
          items={[{ label: 'Shopping Bag', to: '/cart' }, { label: 'Checkout' }]}
        />

        <motion.header
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3 mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6"
        >
          <div>
            <div className="inline-flex items-center gap-1.5 text-brand-green font-sans text-[11px] font-medium uppercase tracking-[0.16em]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Secure Boutique Checkout</span>
            </div>
            <h1 className="mt-1.5 font-serif text-[32px] sm:text-[42px] font-medium leading-[1.08] text-ink">
              Complete Your Order
            </h1>
            <p className="mt-1.5 font-sans text-sm text-ink-secondary">
              A few details away from your next favourite ensemble.
            </p>
          </div>

          <div className="rounded-[4px] border border-brand-green/25 bg-white px-3.5 py-2.5 flex items-start gap-2.5 sm:max-w-xs">
            <Info className="w-4 h-4 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
            <p className="font-sans text-[11px] leading-relaxed text-ink-secondary">
              <strong className="text-ink">Client Demo Checkout:</strong> Order placement is
              simulated locally with zero real charges.
            </p>
          </div>
        </motion.header>

        {isBuyNowMode && cartItems.length > 0 && (
          <div className="mb-6 rounded-[4px] border border-border bg-white px-4 py-2.5 flex items-center gap-2 font-sans text-xs text-ink-secondary">
            <Sparkles className="w-3.5 h-3.5 text-brand-secondary shrink-0" aria-hidden="true" />
            <span>
              Express Buy Now mode active — your {cartItems.length} existing bag{' '}
              {cartItems.length === 1 ? 'item remains' : 'items remain'} safely saved in your
              shopping bag.
            </span>
          </div>
        )}

        {/* B. Multi-Step Progress Indicator */}
        <div className="mb-7">
          <CheckoutStepper
            steps={CHECKOUT_STEPS}
            currentStep={currentStep}
            maxCompletedStep={maxCompletedStep}
            onSelectStep={goToStep}
          />
        </div>

        {/* Main Two-Column Checkout Grid */}
        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Multi-Step Column */}
          <div ref={stepCardRef} className="lg:col-span-7 xl:col-span-8 space-y-5 min-w-0">
            {/* Mobile Compact Summary Bar sits at top on mobile screens */}
            <div className="lg:hidden">
              <CheckoutOrderSummary
                items={checkoutItems}
                subtotal={subtotal}
                catalogDiscount={catalogDiscount}
                couponCode={couponInput}
                appliedCoupon={appliedCoupon}
                couponDiscount={couponDiscount}
                couponMessage={couponMessage}
                shippingFee={shippingFee}
                total={total}
                isBuyNowMode={isBuyNowMode}
                onUpdateQuantity={updateQuantity}
                onCouponInputChange={setCouponInput}
                onApplyCoupon={handleApplyCoupon}
                onRemoveCoupon={() => {
                  setAppliedCoupon(null);
                  setCouponInput('');
                  setCouponMessage(null);
                }}
              />
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {currentStep === 0 && (
                <motion.div
                  key="step-contact"
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, x: stepDirection * 18 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    reducedMotion
                      ? undefined
                      : { opacity: 0, x: stepDirection * -18 }
                  }
                  transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-white border border-border rounded-[4px] p-5 sm:p-7 space-y-6"
                >
                  <div className="border-b border-border pb-4">
                    <h2 className="font-serif text-2xl sm:text-[28px] font-medium text-ink">
                      01. Contact Information
                    </h2>
                    <p className="mt-1 font-sans text-xs sm:text-sm text-ink-secondary">
                      Where should we send your order updates?
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FloatingInput
                      id="chk-name"
                      label="Full Name"
                      type="text"
                      autoComplete="name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      error={contactErrors.fullName}
                      isValid={isNameValid}
                      showValidation={step1Submitted}
                      containerClassName="sm:col-span-2"
                    />

                    <FloatingInput
                      id="chk-email"
                      label="Email Address"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      error={contactErrors.email}
                      isValid={isEmailValid}
                      showValidation={step1Submitted}
                    />

                    <FloatingInput
                      id="chk-phone"
                      label="Mobile Number"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      required
                      maxLength={countryCode === '+91' ? 10 : 12}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      error={contactErrors.phone}
                      isValid={isPhoneValid}
                      showValidation={step1Submitted}
                      prefixNode={
                        <select
                          aria-label="Country Code"
                          value={countryCode}
                          onChange={(e) => setCountryCode(e.target.value)}
                          className="bg-transparent font-sans text-xs font-semibold text-ink focus:outline-none cursor-pointer pr-1"
                        >
                          {COUNTRY_CODES.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      }
                    />
                  </div>

                  <div className="pt-2 flex justify-end">
                    <Button
                      type="button"
                      variant="primary"
                      size="lg"
                      onClick={handleNextFromContact}
                      className="w-full sm:w-auto min-w-[210px]"
                    >
                      <span>Continue to Delivery</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {currentStep === 1 && (
                <motion.div
                  key="step-delivery"
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, x: stepDirection * 18 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    reducedMotion
                      ? undefined
                      : { opacity: 0, x: stepDirection * -18 }
                  }
                  transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  {/* Section 02 — Shipping Address */}
                  <div className="bg-white border border-border rounded-[4px] p-5 sm:p-7 space-y-5">
                    <div className="border-b border-border pb-4">
                      <h2 className="font-serif text-2xl sm:text-[28px] font-medium text-ink">
                        02. Shipping Address
                      </h2>
                      <p className="mt-1 font-sans text-xs sm:text-sm text-ink-secondary">
                        Where would you like your order delivered?
                      </p>
                    </div>

                    {isAuthenticated && addresses.length > 0 && (
                      <AddressSelectionCards
                        addresses={addresses}
                        selectedAddressId={selectedAddressId}
                        onSelectAddress={handleSelectSavedAddress}
                        onSelectNew={handleSelectNewAddress}
                      />
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FloatingInput
                        id="chk-line1"
                        label="Address Line 1"
                        type="text"
                        autoComplete="address-line1"
                        required
                        value={line1}
                        onChange={(e) => {
                          setSelectedAddressId('new');
                          setLine1(e.target.value);
                        }}
                        error={shippingErrors.line1}
                        isValid={isLine1Valid}
                        showValidation={step2Submitted}
                        containerClassName="sm:col-span-2"
                      />

                      <FloatingInput
                        id="chk-line2"
                        label="Apartment / Landmark (Optional)"
                        type="text"
                        autoComplete="address-line2"
                        value={line2}
                        onChange={(e) => setLine2(e.target.value)}
                        isValid={line2.trim().length > 0}
                        containerClassName="sm:col-span-2"
                      />

                      <FloatingInput
                        id="chk-city"
                        label="City"
                        type="text"
                        autoComplete="address-level2"
                        required
                        value={city}
                        onChange={(e) => {
                          setSelectedAddressId('new');
                          setCity(e.target.value);
                        }}
                        error={shippingErrors.city}
                        isValid={isCityValid}
                        showValidation={step2Submitted}
                      />

                      <FloatingInput
                        id="chk-state"
                        label="State"
                        type="text"
                        autoComplete="address-level1"
                        required
                        value={stateName}
                        onChange={(e) => {
                          setSelectedAddressId('new');
                          setStateName(e.target.value);
                        }}
                        error={shippingErrors.state}
                        isValid={isStateValid}
                        showValidation={step2Submitted}
                      />

                      <FloatingInput
                        id="chk-pin"
                        label="PIN Code"
                        type="text"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        maxLength={6}
                        required
                        value={pincode}
                        onChange={(e) => {
                          setSelectedAddressId('new');
                          setPincode(e.target.value.replace(/\D/g, ''));
                        }}
                        error={shippingErrors.pincode}
                        isValid={isPinValid}
                        showValidation={step2Submitted}
                      />

                      <FloatingInput
                        id="chk-country"
                        label="Country"
                        type="text"
                        autoComplete="country-name"
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        error={shippingErrors.country}
                        isValid={isCountryValid}
                        showValidation={step2Submitted}
                      />
                    </div>

                    {/* Animated Billing Address Toggle */}
                    <div className="pt-3 border-t border-border">
                      <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={sameAsShipping}
                          onChange={(e) => setSameAsShipping(e.target.checked)}
                          className="h-4 w-4 rounded border-border accent-brand-green cursor-pointer"
                        />
                        <span className="font-sans text-sm text-ink">
                          Billing address is the same as shipping address
                        </span>
                      </label>

                      <AnimatePresence initial={false}>
                        {!sameAsShipping && (
                          <motion.div
                            initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
                            transition={{
                              duration: reducedMotion ? 0 : 0.25,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="overflow-hidden"
                          >
                            <div className="mt-4 pt-4 border-t border-border/60 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                              <FloatingInput
                                id="chk-bill-line1"
                                label="Billing Street Address"
                                type="text"
                                required
                                value={billingLine1}
                                onChange={(e) => setBillingLine1(e.target.value)}
                                error={shippingErrors.billingLine1}
                                isValid={billingLine1.trim().length >= 5}
                                showValidation={step2Submitted}
                                containerClassName="sm:col-span-3"
                              />
                              <FloatingInput
                                id="chk-bill-city"
                                label="Billing City"
                                type="text"
                                required
                                value={billingCity}
                                onChange={(e) => setBillingCity(e.target.value)}
                                error={shippingErrors.billingCity}
                                isValid={billingCity.trim().length >= 2}
                                showValidation={step2Submitted}
                                containerClassName="sm:col-span-2"
                              />
                              <FloatingInput
                                id="chk-bill-pin"
                                label="Billing PIN"
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                required
                                value={billingPincode}
                                onChange={(e) =>
                                  setBillingPincode(e.target.value.replace(/\D/g, ''))
                                }
                                error={shippingErrors.billingPincode}
                                isValid={billingPincode.replace(/\D/g, '').length === 6}
                                showValidation={step2Submitted}
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

<<<<<<< HEAD
            {/* Delivery Options */}
            <div className="bg-white border border-border rounded-[4px] p-5 sm:p-6 space-y-4">
              <h2 className="font-serif text-2xl font-medium text-ink">3. Delivery Option</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryOption('standard')}
                  className={cn(
                    'p-4 rounded-[4px] border text-left transition-colors',
                    deliveryOption === 'standard'
                      ? 'border-brand-green bg-ivory/70'
                      : 'border-border bg-white hover:border-brand-muted'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-sm font-semibold text-ink flex items-center gap-2">
                      <Truck className="w-4 h-4 text-brand-green" />
                      Standard Dispatch
                    </span>
                    <span className="font-sans text-xs font-semibold text-brand-green">
                      {subtotal >= FREE_SHIPPING_THRESHOLD ? 'Complimentary' : formatPrice(150)}
                    </span>
=======
                  {/* Section 03 — Delivery Options */}
                  <div className="bg-white border border-border rounded-[4px] p-5 sm:p-7 space-y-4">
                    <div className="border-b border-border pb-4">
                      <h2 className="font-serif text-2xl sm:text-[28px] font-medium text-ink">
                        03. Delivery Options
                      </h2>
                      <p className="mt-1 font-sans text-xs sm:text-sm text-ink-secondary">
                        Choose how you'd like your order delivered.
                      </p>
                    </div>

                    <div role="radiogroup" aria-label="Delivery options" className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <CheckoutRadioCard
                        name="deliveryOption"
                        selected={deliveryOption === 'standard'}
                        onSelect={() => setDeliveryOption('standard')}
                        title="Standard Dispatch"
                        priceLabel={
                          subtotal >= FREE_SHIPPING_THRESHOLD
                            ? 'Complimentary'
                            : formatPrice(150)
                        }
                        priceHighlight={subtotal >= FREE_SHIPPING_THRESHOLD}
                        icon={<Truck className="w-4 h-4" aria-hidden="true" />}
                        description="Pan-India courier coordination. Estimated timeline: 3–5 business days (simulated)."
                      />

                      <CheckoutRadioCard
                        name="deliveryOption"
                        selected={deliveryOption === 'express'}
                        onSelect={() => setDeliveryOption('express')}
                        title="Express Priority"
                        priceLabel={formatPrice(299)}
                        icon={<Sparkles className="w-4 h-4" aria-hidden="true" />}
                        description="Priority atelier packing & dispatch handling. Estimated timeline: 1–2 business days (simulated)."
                      />
                    </div>
>>>>>>> origin/Juned
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={() => goToStep(0)}
                    >
                      Back to Contact
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="lg"
                      onClick={handleNextFromDelivery}
                      className="w-full sm:w-auto min-w-[210px]"
                    >
                      <span>Continue to Payment</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </motion.div>
              )}

<<<<<<< HEAD
            {/* Payment Option & Order Notes */}
            <div className="bg-white border border-border rounded-[4px] p-5 sm:p-6 space-y-4">
              <h2 className="font-serif text-2xl font-medium text-ink">4. Payment Method</h2>
              {isVerifyingPayment && (
                <div className="p-3 rounded-[4px] bg-ivory border border-border text-xs font-sans text-ink">
                  Verifying your Razorpay payment with WooCommerce...
                </div>
              )}
              <div className="space-y-3">
                {availablePayments.map((method) => (
                  <label
                    key={method.id}
                    className={cn(
                      'flex items-start gap-3 p-4 rounded-[4px] border cursor-pointer transition-colors',
                      paymentMethod === method.id
                        ? 'border-brand-green bg-ivory/70'
                        : 'border-border bg-white'
                    )}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === method.id}
                      onChange={() => setPaymentMethod(method.id)}
                      className="mt-1 accent-brand-green"
                    />
                    <div>
                      <p className="font-sans text-sm font-semibold text-ink">{method.label}</p>
                      <p className="font-sans text-xs text-ink-secondary mt-0.5">
                        {method.description}
                      </p>
                    </div>
                  </label>
                ))}
              </div>

              <div className="pt-2">
                <label htmlFor="chk-notes" className="block font-sans text-xs font-medium text-ink mb-1.5">
                  Order or Tailoring Notes (Optional)
                </label>
                <textarea
                  id="chk-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gift note or delivery instruction..."
                  className="w-full p-3 rounded-[4px] border border-border bg-ivory/30 font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                />
              </div>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-4">
            {submitError && (
              <div className="mb-4 rounded-[4px] border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
                {submitError}
              </div>
            )}
            <CheckoutOrderSummary
              items={checkoutItems}
              subtotal={subtotal}
              catalogDiscount={catalogDiscount}
              couponCode={couponInput}
              appliedCoupon={appliedCoupon}
              couponDiscount={couponDiscount}
              couponMessage={couponMessage}
              shippingFee={shippingFee}
              total={total}
              isSubmitting={isSubmitting}
              onCouponInputChange={setCouponInput}
              onApplyCoupon={handleApplyCoupon}
              onRemoveCoupon={() => {
                setAppliedCoupon(null);
                setCouponInput('');
                setCouponMessage(null);
=======
              {currentStep === 2 && (
                <motion.div
                  key="step-payment"
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, x: stepDirection * 18 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    reducedMotion
                      ? undefined
                      : { opacity: 0, x: stepDirection * -18 }
                  }
                  transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-white border border-border rounded-[4px] p-5 sm:p-7 space-y-6"
                >
                  <div className="border-b border-border pb-4">
                    <h2 className="font-serif text-2xl sm:text-[28px] font-medium text-ink">
                      04. Payment Method
                    </h2>
                    <p className="mt-1 font-sans text-xs sm:text-sm text-ink-secondary">
                      Choose your preferred payment method.
                    </p>
                  </div>

                  <div role="radiogroup" aria-label="Payment method" className="space-y-3.5">
                    <CheckoutRadioCard
                      name="paymentMethod"
                      selected={paymentMethod === 'cod'}
                      onSelect={() => setPaymentMethod('cod')}
                      title="Cash on Delivery"
                      badgeText="Demo Simulation"
                      icon={<Banknote className="w-4 h-4" aria-hidden="true" />}
                      description="Settle upon doorstep delivery. Continues directly through the local demonstration order flow."
                    />

                    <CheckoutRadioCard
                      name="paymentMethod"
                      selected={paymentMethod === 'online-demo'}
                      onSelect={() => setPaymentMethod('online-demo')}
                      title="UPI & Online Payment"
                      badgeText="Simulated Demo"
                      icon={<Smartphone className="w-4 h-4" aria-hidden="true" />}
                      description="Simulates an instant digital payment confirmation without requesting card or UPI credentials."
                    />
                  </div>

                  {/* Special Instructions */}
                  <div className="pt-4 border-t border-border space-y-2">
                    <label
                      htmlFor="chk-notes"
                      className="block font-sans text-xs font-semibold uppercase tracking-[0.12em] text-ink"
                    >
                      Special Instructions{' '}
                      <span className="font-normal text-ink-secondary normal-case tracking-normal">
                        (Optional)
                      </span>
                    </label>
                    <textarea
                      id="chk-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any delivery preferences or special instructions?"
                      className="w-full p-3.5 rounded-[4px] border border-border bg-ivory/30 font-sans text-sm text-ink placeholder:text-ink-secondary focus:outline-none focus:border-brand-green transition-colors"
                    />
                  </div>

                  <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={() => goToStep(1)}
                    >
                      Back to Delivery
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="lg"
                      onClick={handleNextFromPayment}
                      className="w-full sm:w-auto min-w-[210px]"
                    >
                      <span>Review Order</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div
                  key="step-review"
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, x: stepDirection * 18 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    reducedMotion
                      ? undefined
                      : { opacity: 0, x: stepDirection * -18 }
                  }
                  transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  <CheckoutReviewStep
                    contact={{
                      fullName: fullName.trim(),
                      email: email.trim(),
                      countryCode,
                      phone: cleanPhoneDigits,
                    }}
                    shipping={{
                      line1: line1.trim(),
                      line2: line2.trim() || undefined,
                      city: city.trim(),
                      state: stateName.trim(),
                      pincode: pincode.replace(/\D/g, ''),
                      country: country.trim(),
                      sameAsShipping,
                      billingLine1: billingLine1.trim() || undefined,
                      billingCity: billingCity.trim() || undefined,
                      billingPincode: billingPincode.replace(/\D/g, '') || undefined,
                    }}
                    deliveryOption={deliveryOption}
                    shippingFee={shippingFee}
                    paymentMethod={paymentMethod}
                    notes={notes.trim() || undefined}
                    items={checkoutItems}
                    total={total}
                    isSubmitting={isSubmitting}
                    submissionError={submissionError}
                    onEditStep={goToStep}
                    onBack={() => goToStep(2)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Desktop Right Sticky Order Summary Column */}
          <div className="hidden lg:block lg:col-span-5 xl:col-span-4">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.45,
                delay: reducedMotion ? 0 : 0.1,
                ease: [0.22, 1, 0.36, 1],
>>>>>>> origin/Juned
              }}
            >
              <CheckoutOrderSummary
                items={checkoutItems}
                subtotal={subtotal}
                catalogDiscount={catalogDiscount}
                couponCode={couponInput}
                appliedCoupon={appliedCoupon}
                couponDiscount={couponDiscount}
                couponMessage={couponMessage}
                shippingFee={shippingFee}
                total={total}
                isBuyNowMode={isBuyNowMode}
                onUpdateQuantity={updateQuantity}
                onCouponInputChange={setCouponInput}
                onApplyCoupon={handleApplyCoupon}
                onRemoveCoupon={() => {
                  setAppliedCoupon(null);
                  setCouponInput('');
                  setCouponMessage(null);
                }}
              />
            </motion.div>
          </div>
        </form>
      </div>
    </section>
  );
}
