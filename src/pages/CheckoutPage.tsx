import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Truck,
  Wallet,
} from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useCustomerStore } from '@/store/useCustomerStore';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { woocommerceApi, type CartSessionSnapshot } from '@/services/woocommerceApi';
import { parseMinorUnitPrice } from '@/services/woocommerceMapper';
import {
  isPhonePeCheckoutEnabled,
  loadRazorpayScript,
  paymentService,
  phonepeApi,
  razorpayApi,
  type SupportedPaymentGatewayId,
} from '@/services/paymentService';
import type { OrderSummary, SavedAddress } from '@/types';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { CheckoutStepper, type CheckoutStepDef } from '@/components/checkout/CheckoutStepper';
import { FloatingInput } from '@/components/checkout/FloatingInput';
import { AddressSelectionCards } from '@/components/checkout/AddressSelectionCards';
import { CheckoutRadioCard } from '@/components/checkout/CheckoutRadioCard';
import { CheckoutOrderSummary } from '@/components/checkout/CheckoutOrderSummary';
import { CheckoutReviewStep } from '@/components/checkout/CheckoutReviewStep';
import { formatPrice } from '@/utils/format';
import { cn } from '@/utils/cn';

const FREE_SHIPPING_THRESHOLD = 2999;
// Keep PhonePe disabled in production until backend sfs_ppe_verify_order_access handles guest-order verification safely.
const PHONEPE_CHECKOUT_ENABLED = isPhonePeCheckoutEnabled();

const CHECKOUT_STEPS: CheckoutStepDef[] = [
  { id: 'contact', label: 'Contact' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'payment', label: 'Payment' },
  { id: 'review', label: 'Review' },
];

const COUNTRY_CODE_OPTIONS = ['+91', '+1', '+44', '+971', '+65', '+61'];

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
  billingState?: string;
  billingPincode?: string;
}

function splitName(fullName: string): { first_name: string; last_name: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { first_name: 'Guest', last_name: 'Customer' };
  if (parts.length === 1) return { first_name: parts[0], last_name: '-' };
  return {
    first_name: parts[0],
    last_name: parts.slice(1).join(' '),
  };
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isBuyNowMode = searchParams.get('mode') === 'buy-now';

  const {
    items: cartItems,
    wcCart,
    buyNowItem,
    updateQuantity,
    applyCoupon,
    removeCoupon,
    selectShippingRate,
    updateCustomer,
    clearCart,
    clearBuyNowItem,
    setLastOrder,
  } = useCartStore();

  const {
    isAuthenticated,
    profile,
    shippingAddress: savedShippingAddr,
    billingAddress: savedBillingAddr,
    fetchAddresses,
  } = useCustomerStore();

  const checkoutItems = isBuyNowMode && buyNowItem ? [buyNowItem] : cartItems;

  // Step state (0: Contact, 1: Delivery, 2: Payment, 3: Review)
  const [currentStep, setCurrentStep] = useState(0);
  const [maxCompletedStep, setMaxCompletedStep] = useState(0);
  const [stepValidationAttempted, setStepValidationAttempted] = useState<Record<number, boolean>>(
    {}
  );

  // Contact state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');

  // Shipping & Billing state
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState<string | 'new'>('new');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [country, setCountry] = useState('India');

  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billingLine1, setBillingLine1] = useState('');
  const [billingCity, setBillingCity] = useState('');
  const [billingState, setBillingState] = useState('');
  const [billingPincode, setBillingPincode] = useState('');

  // Delivery, Payment & Notes
  const [deliveryOption, setDeliveryOption] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<SupportedPaymentGatewayId>('cod');
  const [notes, setNotes] = useState('');

  // Gateway availability discovered from backend configs
  const [razorpayConfig, setRazorpayConfig] = useState<{ enabled: boolean; key_id: string | null }>({
    enabled: false,
    key_id: null,
  });
  const [phonepeConfig, setPhonepeConfig] = useState<{ enabled: boolean }>({ enabled: false });

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const submittedRef = useRef(false);
  const pendingCheckoutOrderRef = useRef<{
    order_id: number;
    order_key: string;
    fingerprint: string;
  } | null>(null);
  const prefilledProfileRef = useRef(false);

  // Load saved addresses for authenticated user + live payment gateway configs
  useEffect(() => {
    if (isAuthenticated) {
      void fetchAddresses();
    }
  }, [isAuthenticated, fetchAddresses]);

  useEffect(() => {
    let active = true;
    const loadGatewayConfigs = async () => {
      const [rpResult, ppResult] = await Promise.allSettled([
        razorpayApi.getConfig(),
        phonepeApi.getConfig(),
      ]);
      if (!active) return;
      if (rpResult.status === 'fulfilled') {
        setRazorpayConfig(rpResult.value);
      }
      if (ppResult.status === 'fulfilled') {
        setPhonepeConfig({ enabled: ppResult.value.enabled });
      }
    };
    void loadGatewayConfigs();
    return () => {
      active = false;
    };
  }, []);

  // Build SavedAddress list strictly from real backend customer store (no invented saved addresses)
  const savedAddresses = useMemo<SavedAddress[]>(() => {
    const list: SavedAddress[] = [];
    if (savedShippingAddr.address_1 && savedShippingAddr.city && savedShippingAddr.postcode) {
      list.push({
        id: 'wc-shipping',
        label: 'Home',
        recipientName:
          [savedShippingAddr.first_name, savedShippingAddr.last_name]
            .filter((p) => p && p !== '-')
            .join(' ') ||
          profile?.fullName ||
          'Primary Address',
        phone: savedShippingAddr.phone || profile?.phone || '',
        line1: savedShippingAddr.address_1,
        line2: savedShippingAddr.address_2 || undefined,
        city: savedShippingAddr.city,
        state: savedShippingAddr.state,
        pincode: savedShippingAddr.postcode,
        isDefault: true,
      });
    }
    if (
      savedBillingAddr.address_1 &&
      savedBillingAddr.city &&
      savedBillingAddr.postcode &&
      savedBillingAddr.address_1 !== savedShippingAddr.address_1
    ) {
      list.push({
        id: 'wc-billing',
        label: 'Work',
        recipientName:
          [savedBillingAddr.first_name, savedBillingAddr.last_name]
            .filter((p) => p && p !== '-')
            .join(' ') ||
          profile?.fullName ||
          'Billing Address',
        phone: savedBillingAddr.phone || profile?.phone || '',
        line1: savedBillingAddr.address_1,
        line2: savedBillingAddr.address_2 || undefined,
        city: savedBillingAddr.city,
        state: savedBillingAddr.state,
        pincode: savedBillingAddr.postcode,
        isDefault: false,
      });
    }
    return list;
  }, [savedShippingAddr, savedBillingAddr, profile]);

  // Pre-fill contact fields cleanly once when profile / wcCart hydrates and user hasn't typed
  useEffect(() => {
    if (prefilledProfileRef.current) return;
    const wcBill = wcCart?.billing_address;
    const sourceName =
      profile?.fullName ||
      [wcBill?.first_name, wcBill?.last_name].filter((s) => s && s !== '-').join(' ');
    const sourceEmail = profile?.email || wcBill?.email || '';
    const sourcePhone = (profile?.phone || wcBill?.phone || '').replace(/\D/g, '').slice(-10);

    if (sourceName || sourceEmail || sourcePhone) {
      prefilledProfileRef.current = true;
      queueMicrotask(() => {
        if (sourceName && !fullName) setFullName(sourceName);
        if (sourceEmail && !email) setEmail(sourceEmail);
        if (sourcePhone && !phone) setPhone(sourcePhone);
      });
    }
  }, [profile, wcCart, fullName, email, phone]);

  // Authoritative pricing calculations synced with WooCommerce Store API cart (or buyNowItem)
  const itemsSubtotal = checkoutItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const mrpTotal = checkoutItems.reduce(
    (sum, item) => sum + (item.originalPrice ?? item.price) * item.quantity,
    0
  );
  const catalogDiscount = Math.max(0, mrpTotal - itemsSubtotal);

  const wcActive = !isBuyNowMode && Boolean(wcCart && wcCart.items.length > 0);
  const wcMinor = wcCart?.totals?.currency_minor_unit ?? 2;
  const wcSubtotal = wcActive ? parseMinorUnitPrice(wcCart?.totals?.total_items, wcMinor) : 0;
  const subtotal = wcActive && wcSubtotal > 0 ? wcSubtotal : itemsSubtotal;

  const appliedCoupon = wcActive ? wcCart?.coupons?.[0]?.code ?? null : null;
  const couponDiscount = wcActive
    ? parseMinorUnitPrice(wcCart?.totals?.total_discount, wcMinor)
    : 0;
  const wcTaxAmount = wcActive ? parseMinorUnitPrice(wcCart?.totals?.total_tax, wcMinor) : 0;

  const wcShippingPkg = wcActive ? wcCart?.shipping_rates?.[0] : undefined;
  const wcRates = wcShippingPkg?.shipping_rates ?? [];
  const selectedWcRate = wcRates.find((r) => r.selected) ?? wcRates[0];

  const shippingFee =
    wcActive && wcRates.length > 0 && selectedWcRate
      ? parseMinorUnitPrice(selectedWcRate.price, selectedWcRate.currency_minor_unit ?? wcMinor)
      : deliveryOption === 'express'
      ? 299
      : subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : 150;

  const total = Math.max(0, subtotal - couponDiscount + shippingFee + wcTaxAmount);

  const deliveryLabel =
    wcActive && wcRates.length > 0 && selectedWcRate
      ? selectedWcRate.name
      : deliveryOption === 'express'
      ? 'Express Priority'
      : 'Standard Dispatch';

  const wcPaymentMethods = wcCart?.payment_methods;

  // Supported Payment Methods filtered by backend configuration
  const availablePaymentMethods = useMemo(() => {
    const wcMethods =
      wcPaymentMethods && wcPaymentMethods.length > 0
        ? wcPaymentMethods
        : ['cod'];
    const resolved = paymentService.getAvailableMethods(
      wcMethods,
      razorpayConfig.enabled && Boolean(razorpayConfig.key_id),
      PHONEPE_CHECKOUT_ENABLED && phonepeConfig.enabled
    );
    if (resolved.length > 0) return resolved;
    return [
      {
        id: 'cod' as SupportedPaymentGatewayId,
        label: 'Cash on Delivery',
        description: 'Pay in cash or UPI upon delivery.',
        enabled: true,
      },
    ];
  }, [wcPaymentMethods, razorpayConfig, phonepeConfig]);

  // Keep paymentMethod always aligned with currently available methods
  useEffect(() => {
    if (!availablePaymentMethods.some((m) => m.id === paymentMethod)) {
      queueMicrotask(() => setPaymentMethod(availablePaymentMethods[0].id));
    }
  }, [availablePaymentMethods, paymentMethod]);

  // Field Validation Helpers
  const cleanPhoneDigits = phone.replace(/\D/g, '');
  const cleanPinDigits = pincode.replace(/\D/g, '');

  const isNameValid = fullName.trim().length >= 2;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isPhoneValid =
    countryCode === '+91'
      ? /^[6-9]\d{9}$/.test(cleanPhoneDigits)
      : cleanPhoneDigits.length >= 7 && cleanPhoneDigits.length <= 15;

  const isLine1Valid = line1.trim().length >= 5;
  const isCityValid = city.trim().length >= 2;
  const isStateValid = stateName.trim().length >= 2;
  const isPinValid =
    country.trim().toLowerCase() === 'india'
      ? /^\d{6}$/.test(cleanPinDigits)
      : pincode.trim().length >= 4;
  const isCountryValid = country.trim().length >= 2;

  const isBillLine1Valid = sameAsShipping || billingLine1.trim().length >= 5;
  const isBillCityValid = sameAsShipping || billingCity.trim().length >= 2;
  const isBillStateValid = sameAsShipping || billingState.trim().length >= 2;
  const isBillPinValid = sameAsShipping || /^\d{6}$/.test(billingPincode.replace(/\D/g, ''));

  const fieldErrors: FormErrors = {
    fullName: !isNameValid ? 'Please enter your full name.' : undefined,
    email: !isEmailValid ? 'Please enter a valid email address.' : undefined,
    phone: !isPhoneValid
      ? countryCode === '+91'
        ? 'Enter a valid 10-digit Indian mobile number starting with 6–9.'
        : 'Enter a valid mobile number (7–15 digits).'
      : undefined,
    line1: !isLine1Valid ? 'Please enter your street address / house details.' : undefined,
    city: !isCityValid ? 'City is required.' : undefined,
    state: !isStateValid ? 'State is required.' : undefined,
    pincode: !isPinValid ? 'Enter a valid 6-digit PIN code.' : undefined,
    country: !isCountryValid ? 'Country is required.' : undefined,
    billingLine1: !isBillLine1Valid ? 'Billing street address is required.' : undefined,
    billingCity: !isBillCityValid ? 'Billing city is required.' : undefined,
    billingState: !isBillStateValid ? 'Billing state is required.' : undefined,
    billingPincode: !isBillPinValid ? 'Enter a valid 6-digit billing PIN code.' : undefined,
  };

  const isStepValid = (stepIdx: number): boolean => {
    if (stepIdx === 0) return isNameValid && isEmailValid && isPhoneValid;
    if (stepIdx === 1) {
      return (
        isLine1Valid &&
        isCityValid &&
        isStateValid &&
        isPinValid &&
        isCountryValid &&
        isBillLine1Valid &&
        isBillCityValid &&
        isBillStateValid &&
        isBillPinValid
      );
    }
    if (stepIdx === 2) return availablePaymentMethods.some((m) => m.id === paymentMethod);
    return true;
  };

  const buildWooAddresses = () => {
    const { first_name, last_name } = splitName(fullName);
    const countryIso = country.trim().toLowerCase() === 'india' ? 'IN' : 'IN';
    const shippingAddr = {
      first_name,
      last_name,
      address_1: line1.trim(),
      address_2: line2.trim(),
      city: city.trim(),
      state: stateName.trim(),
      postcode: cleanPinDigits || pincode.trim(),
      country: countryIso,
      phone: `${countryCode}${cleanPhoneDigits}`,
    };
    const billingAddr = sameAsShipping
      ? { ...shippingAddr, email: email.trim() }
      : {
          first_name,
          last_name,
          address_1: billingLine1.trim(),
          address_2: '',
          city: billingCity.trim(),
          state: billingState.trim() || stateName.trim(),
          postcode: billingPincode.replace(/\D/g, ''),
          country: countryIso,
          email: email.trim(),
          phone: `${countryCode}${cleanPhoneDigits}`,
        };
    return { billingAddr, shippingAddr };
  };

  const handleContinueFromStep = async (nextStep: number) => {
    setStepValidationAttempted((prev) => ({ ...prev, [currentStep]: true }));
    if (!isStepValid(currentStep)) return;

    if (currentStep === 1 && wcActive) {
      const { billingAddr, shippingAddr } = buildWooAddresses();
      void updateCustomer(billingAddr, shippingAddr);
    }

    setMaxCompletedStep((prev) => Math.max(prev, currentStep + 1));
    setCurrentStep(nextStep);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleSelectStep = (targetStep: number) => {
    if (targetStep === currentStep) return;
    if (targetStep < currentStep || targetStep <= maxCompletedStep) {
      // If moving forward to a previously reached step, ensure intermediate current step is still valid
      if (targetStep > currentStep && !isStepValid(currentStep)) {
        setStepValidationAttempted((prev) => ({ ...prev, [currentStep]: true }));
        return;
      }
      setCurrentStep(targetStep);
    }
  };

  const handleSelectSavedAddress = (addr: SavedAddress) => {
    setSelectedSavedAddressId(addr.id);
    if (addr.recipientName && !fullName) setFullName(addr.recipientName);
    if (addr.phone && !phone) setPhone(addr.phone.replace(/\D/g, '').slice(-10));
    setLine1(addr.line1);
    setLine2(addr.line2 || '');
    setCity(addr.city);
    setStateName(addr.state);
    setPincode(addr.pincode);
    setCountry('India');
  };

  const handleSelectNewAddress = () => {
    setSelectedSavedAddressId('new');
    setLine1('');
    setLine2('');
    setCity('');
    setStateName('');
    setPincode('');
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponMessage('Enter a promo code to apply.');
      return;
    }
    if (!wcActive) {
      setCouponMessage('Promo codes apply cleanly to standard bag checkout items.');
      return;
    }
    try {
      setCouponMessage(null);
      await applyCoupon(code);
      setCouponInput('');
      setCouponMessage(`Promo code ${code} applied.`);
    } catch (err) {
      setCouponMessage(err instanceof Error ? err.message : 'Unable to apply coupon code.');
    }
  };

  const handleRemoveCoupon = async () => {
    if (!appliedCoupon) return;
    try {
      await removeCoupon(appliedCoupon);
      setCouponMessage(null);
    } catch (err) {
      setCouponMessage(err instanceof Error ? err.message : 'Unable to remove coupon code.');
    }
  };

  const finalizeOrderSuccess = (
    order: OrderSummary,
    usedIsolatedToken: boolean,
    savedSnapshot: CartSessionSnapshot | null
  ) => {
    pendingCheckoutOrderRef.current = null;
    setLastOrder(order);
    if (isBuyNowMode && buyNowItem) {
      clearBuyNowItem();
      if (usedIsolatedToken) {
        woocommerceApi.restoreCartSession(savedSnapshot);
        void useCartStore.getState().syncCart();
      }
    } else {
      clearCart();
    }
    navigate('/order-success', { state: { order }, replace: true });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (currentStep < 3) {
      await handleContinueFromStep(currentStep + 1);
      return;
    }

    if (submittedRef.current || isSubmitting || checkoutItems.length === 0) return;
    setStepValidationAttempted({ 0: true, 1: true, 2: true, 3: true });

    if (!isStepValid(0)) {
      setCurrentStep(0);
      return;
    }
    if (!isStepValid(1)) {
      setCurrentStep(1);
      return;
    }
    if (!isStepValid(2)) {
      setCurrentStep(2);
      return;
    }

    submittedRef.current = true;
    setIsSubmitting(true);
    setSubmissionError(null);

    const { billingAddr, shippingAddr } = buildWooAddresses();
    const orderSubtotal = subtotal;
    const orderShipping = shippingFee;
    const orderTax = wcTaxAmount;
    const orderCouponDiscount = couponDiscount;
    const orderTotal = total;
    const selectedMethodSnapshot = paymentMethod;

    const usedIsolatedBuyNow = Boolean(isBuyNowMode && buyNowItem);
    const savedSessionSnapshot = usedIsolatedBuyNow ? woocommerceApi.snapshotCartSession() : null;

    const restoreSavedCartSession = () => {
      if (!usedIsolatedBuyNow) return;
      woocommerceApi.restoreCartSession(savedSessionSnapshot);
    };

    const checkoutFingerprint = JSON.stringify({
      method: selectedMethodSnapshot,
      buyNow: usedIsolatedBuyNow,
      items: checkoutItems.map((it) => `${it.productId}:${it.quantity}:${it.selectedSize ?? ''}:${it.selectedColor ?? ''}`),
      coupon: appliedCoupon ?? '',
      billingAddr,
      shippingAddr,
      notes: notes.trim(),
    });

    try {
      let wcCheckoutRes: { order_id: number; order_key: string };
      if (
        pendingCheckoutOrderRef.current &&
        pendingCheckoutOrderRef.current.fingerprint === checkoutFingerprint
      ) {
        wcCheckoutRes = pendingCheckoutOrderRef.current;
      } else {
        if (usedIsolatedBuyNow && buyNowItem) {
          const numId = Number(buyNowItem.productId);
          if (!Number.isFinite(numId) || numId <= 0) {
            throw new Error('This item requires live catalog synchronization before checkout.');
          }
          await woocommerceApi.beginIsolatedCartSession();
          await woocommerceApi.addToCart(numId, buyNowItem.quantity);
        }

        await woocommerceApi.updateCustomer(billingAddr, shippingAddr);
        const createdOrder = await woocommerceApi.submitCheckout({
          billing_address: billingAddr,
          shipping_address: shippingAddr,
          customer_note: notes.trim() || undefined,
          payment_method: selectedMethodSnapshot,
        });
        if (!Number.isInteger(createdOrder.order_id) || createdOrder.order_id <= 0 || !createdOrder.order_key) {
          throw new Error('Checkout did not return valid order authorization details.');
        }
        wcCheckoutRes = createdOrder;
        pendingCheckoutOrderRef.current = {
          order_id: createdOrder.order_id,
          order_key: createdOrder.order_key,
          fingerprint: checkoutFingerprint,
        };
      }

      const baseOrder: OrderSummary = {
        orderId: String(wcCheckoutRes.order_id),
        orderKey: wcCheckoutRes.order_key,
        createdAt: new Date().toISOString(),
        items: checkoutItems.map((it) => ({ ...it })),
        subtotal: orderSubtotal,
        discount: catalogDiscount,
        couponDiscount: orderCouponDiscount,
        couponCode: appliedCoupon ?? undefined,
        shipping: orderShipping,
        tax: orderTax,
        total: orderTotal,
        paymentMethod: selectedMethodSnapshot,
        paymentStatus: selectedMethodSnapshot === 'cod' ? 'cod' : 'pending',
        deliveryOption:
          deliveryLabel.toLowerCase().includes('express') ? 'express' : 'standard',
        shippingMethodLabel: deliveryLabel,
        customer: {
          fullName: fullName.trim(),
          email: email.trim(),
          countryCode,
          phone: cleanPhoneDigits,
        },
        shippingAddress: {
          line1: line1.trim(),
          line2: line2.trim() || undefined,
          city: city.trim(),
          state: stateName.trim(),
          pincode: cleanPinDigits || pincode.trim(),
          country: country.trim(),
        },
        billingAddress: sameAsShipping
          ? undefined
          : {
              line1: billingLine1.trim(),
              city: billingCity.trim(),
              state: billingState.trim() || stateName.trim(),
              pincode: billingPincode.replace(/\D/g, ''),
              country: country.trim(),
            },
        notes: notes.trim() || undefined,
        mode: usedIsolatedBuyNow ? 'buy-now' : 'cart',
        status: 'Confirmed',
        estimatedDeliveryLabel: selectedWcRate?.delivery_time || undefined,
      };

      // 1. Cash on Delivery -> Authoritative WC order created, payment settles on delivery
      if (selectedMethodSnapshot === 'cod') {
        finalizeOrderSuccess(baseOrder, usedIsolatedBuyNow, savedSessionSnapshot);
        return;
      }

      // 2. Razorpay -> Create gateway order, collect verified payment, verify signature
      if (selectedMethodSnapshot === 'sfs_razorpay' || selectedMethodSnapshot === 'razorpay') {
        const scriptReady = await loadRazorpayScript();
        if (!scriptReady) {
          throw new Error('Unable to load Razorpay payment script. Please retry.');
        }

        const rpOrder = await razorpayApi.createOrder({
          order_id: wcCheckoutRes.order_id,
          order_key: wcCheckoutRes.order_key,
        });

        await new Promise<void>((resolve, reject) => {
          const RazorpayCtor = (
            window as unknown as {
              Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
            }
          ).Razorpay;

          if (!RazorpayCtor) {
            reject(new Error('Razorpay checkout failed to initialize.'));
            return;
          }

          const rzp = new RazorpayCtor({
            key: rpOrder.key_id,
            amount: rpOrder.amount,
            currency: rpOrder.currency || 'INR',
            name: 'Smart Fashion Stores',
            description: `Order #${wcCheckoutRes.order_id}`,
            order_id: rpOrder.razorpay_order_id,
            prefill: {
              name: fullName.trim(),
              email: email.trim(),
              contact: `${countryCode}${cleanPhoneDigits}`,
            },
            theme: { color: '#233F12' },
            modal: {
              ondismiss: async () => {
                try {
                  const statusRes = await razorpayApi.getOrderStatus({
                    order_id: wcCheckoutRes.order_id,
                    order_key: wcCheckoutRes.order_key,
                  });
                  if (statusRes.is_paid) {
                    finalizeOrderSuccess(
                      {
                        ...baseOrder,
                        paymentStatus: 'paid',
                        transactionId: rpOrder.razorpay_order_id,
                      },
                      usedIsolatedBuyNow,
                      savedSessionSnapshot
                    );
                    resolve();
                    return;
                  }
                } catch {
                  // Fall through to standard dismissal error
                }
                reject(new Error('Payment modal was closed before payment completed.'));
              },
            },
            handler: async (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              try {
                const verifyRes = await razorpayApi.verifyPayment({
                  order_id: wcCheckoutRes.order_id,
                  order_key: wcCheckoutRes.order_key,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                });
                if (!verifyRes.verified) {
                  reject(new Error('Payment verification failed. Please contact support or retry.'));
                  return;
                }
                finalizeOrderSuccess(
                  {
                    ...baseOrder,
                    paymentStatus: 'paid',
                    transactionId: response.razorpay_payment_id,
                  },
                  usedIsolatedBuyNow,
                  savedSessionSnapshot
                );
                resolve();
              } catch (verifyErr) {
                reject(
                  verifyErr instanceof Error
                    ? verifyErr
                    : new Error('Unable to verify Razorpay payment.')
                );
              }
            },
          });

          rzp.open();
        });
        return;
      }

      // 3. PhonePe -> Initiate redirect & verify cleanly upon return to /order-success
      if (selectedMethodSnapshot === 'sfs_phonepe' || selectedMethodSnapshot === 'phonepe') {
        const returnUrl = `${window.location.origin}/order-success?gateway=phonepe&order_id=${
          wcCheckoutRes.order_id
        }&order_key=${encodeURIComponent(wcCheckoutRes.order_key)}`;
        const ppInit = await phonepeApi.initiate({
          order_id: wcCheckoutRes.order_id,
          order_key: wcCheckoutRes.order_key,
          redirect_url: returnUrl,
        });
        setLastOrder(baseOrder);
        window.location.href = ppInit.redirect_url;
        return;
      }

      finalizeOrderSuccess(baseOrder, usedIsolatedBuyNow, savedSessionSnapshot);
    } catch (err) {
      restoreSavedCartSession();
      submittedRef.current = false;
      setIsSubmitting(false);
      setSubmissionError(
        err instanceof Error
          ? err.message
          : 'Unable to complete your order right now. Please review your details and retry.'
      );
    }
  };

  if (checkoutItems.length === 0) {
    return (
      <section className="py-16 bg-ivory min-h-[70vh]">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8 text-center">
          <div className="mx-auto max-w-lg bg-white border border-border rounded-[4px] p-8 sm:p-12">
            <h1 className="font-serif text-3xl font-medium text-ink">No items to checkout</h1>
            <p className="mt-2 font-sans text-sm text-ink-secondary">
              Add ensembles to your shopping bag or select Buy Now on any silhouette to proceed.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button asChild variant="primary">
                <Link to="/shop">Explore Catalog</Link>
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
    <section className="py-8 sm:py-12 bg-ivory pb-24 lg:pb-16 min-h-[82vh]">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Shopping Bag', to: '/cart' }, { label: 'Checkout' }]} />

        {/* Luxury Editorial Header */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-5"
        >
          <div>
            <h1 className="font-serif text-[32px] sm:text-[42px] font-medium leading-[1.08] text-ink">
              Complete Your Order
            </h1>
            <p className="mt-1.5 font-sans text-sm text-ink-secondary">
              A few details away from your next favourite ensemble.
            </p>
            {isBuyNowMode && cartItems.length > 0 && (
              <p className="mt-1.5 font-sans text-xs text-brand-green">
                Express Buy Now active — your {cartItems.length} existing bag{' '}
                {cartItems.length === 1 ? 'item remains' : 'items remain'} safely saved in your
                shopping bag.
              </p>
            )}
          </div>

          <div className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-[4px] bg-white border border-border font-sans text-xs text-brand-green">
            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="font-medium tracking-[0.04em]">Secure Checkout</span>
          </div>
        </motion.div>

        {/* Animated 4-Stage Stepper */}
        <div className="mb-7">
          <CheckoutStepper
            steps={CHECKOUT_STEPS}
            currentStep={currentStep}
            maxCompletedStep={maxCompletedStep}
            onSelectStep={handleSelectStep}
          />
        </div>

        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Mobile Expandable Order Summary cleanly above form on < lg */}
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
              taxAmount={wcTaxAmount}
              total={total}
              isSubmitting={isSubmitting}
              hideSubmitButton={currentStep < 3}
              isBuyNowMode={isBuyNowMode}
              onUpdateQuantity={(id, qty) => void updateQuantity(id, qty)}
              onCouponInputChange={setCouponInput}
              onApplyCoupon={() => void handleApplyCoupon()}
              onRemoveCoupon={() => void handleRemoveCoupon()}
            />
          </div>

          {/* Left Column: Multi-Step Checkout Forms */}
          <div className="lg:col-span-7 xl:col-span-8">
            <AnimatePresence mode="wait" initial={false}>
              {/* STEP 0: 01. CONTACT INFORMATION */}
              {currentStep === 0 && (
                <motion.div
                  key="step-contact"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-white border border-border rounded-[4px] p-5 sm:p-7 space-y-5"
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
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      error={fieldErrors.fullName}
                      isValid={isNameValid}
                      showValidation={Boolean(stepValidationAttempted[0])}
                      autoComplete="name"
                      containerClassName="sm:col-span-2"
                    />

                    <FloatingInput
                      id="chk-email"
                      label="Email Address"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      error={fieldErrors.email}
                      isValid={isEmailValid}
                      showValidation={Boolean(stepValidationAttempted[0])}
                      autoComplete="email"
                    />

                    <FloatingInput
                      id="chk-phone"
                      label="Mobile Number"
                      type="tel"
                      inputMode="numeric"
                      maxLength={countryCode === '+91' ? 10 : 15}
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      error={fieldErrors.phone}
                      isValid={isPhoneValid}
                      showValidation={Boolean(stepValidationAttempted[0])}
                      autoComplete="tel-national"
                      prefixNode={
                        <select
                          aria-label="Country code"
                          value={countryCode}
                          onChange={(e) => setCountryCode(e.target.value)}
                          className="bg-transparent font-sans text-xs font-semibold text-ink focus:outline-none cursor-pointer pr-1"
                        >
                          {COUNTRY_CODE_OPTIONS.map((code) => (
                            <option key={code} value={code}>
                              {code}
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
                      onClick={() => void handleContinueFromStep(1)}
                      className="w-full sm:w-auto h-12"
                    >
                      <span>Continue to Shipping</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* STEP 1: 02. SHIPPING ADDRESS & 03. DELIVERY OPTIONS */}
              {currentStep === 1 && (
                <motion.div
                  key="step-delivery"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  {/* 02. Shipping Address */}
                  <div className="bg-white border border-border rounded-[4px] p-5 sm:p-7 space-y-5">
                    <div className="border-b border-border pb-4">
                      <h2 className="font-serif text-2xl sm:text-[28px] font-medium text-ink">
                        02. Shipping Address
                      </h2>
                      <p className="mt-1 font-sans text-xs sm:text-sm text-ink-secondary">
                        Where would you like your order delivered?
                      </p>
                    </div>

                    {savedAddresses.length > 0 && (
                      <AddressSelectionCards
                        addresses={savedAddresses}
                        selectedAddressId={selectedSavedAddressId}
                        onSelectAddress={handleSelectSavedAddress}
                        onSelectNew={handleSelectNewAddress}
                      />
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FloatingInput
                        id="chk-line1"
                        label="Address Line 1"
                        required
                        value={line1}
                        onChange={(e) => setLine1(e.target.value)}
                        error={fieldErrors.line1}
                        isValid={isLine1Valid}
                        showValidation={Boolean(stepValidationAttempted[1])}
                        autoComplete="address-line1"
                        containerClassName="sm:col-span-2"
                      />

                      <FloatingInput
                        id="chk-line2"
                        label="Apartment / Landmark (Optional)"
                        value={line2}
                        onChange={(e) => setLine2(e.target.value)}
                        autoComplete="address-line2"
                        containerClassName="sm:col-span-2"
                      />

                      <FloatingInput
                        id="chk-city"
                        label="City"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        error={fieldErrors.city}
                        isValid={isCityValid}
                        showValidation={Boolean(stepValidationAttempted[1])}
                        autoComplete="address-level2"
                      />

                      <FloatingInput
                        id="chk-state"
                        label="State"
                        required
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        error={fieldErrors.state}
                        isValid={isStateValid}
                        showValidation={Boolean(stepValidationAttempted[1])}
                        autoComplete="address-level1"
                      />

                      <FloatingInput
                        id="chk-pin"
                        label="PIN Code"
                        inputMode="numeric"
                        maxLength={country.trim().toLowerCase() === 'india' ? 6 : 10}
                        required
                        value={pincode}
                        onChange={(e) =>
                          setPincode(
                            country.trim().toLowerCase() === 'india'
                              ? e.target.value.replace(/\D/g, '')
                              : e.target.value
                          )
                        }
                        error={fieldErrors.pincode}
                        isValid={isPinValid}
                        showValidation={Boolean(stepValidationAttempted[1])}
                        autoComplete="postal-code"
                      />

                      <FloatingInput
                        id="chk-country"
                        label="Country"
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        error={fieldErrors.country}
                        isValid={isCountryValid}
                        showValidation={Boolean(stepValidationAttempted[1])}
                        autoComplete="country-name"
                      />
                    </div>

                    {/* Billing Address Same As Shipping Checkbox */}
                    <div className="pt-3 border-t border-border">
                      <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={sameAsShipping}
                          onChange={(e) => setSameAsShipping(e.target.checked)}
                          className="h-4 w-4 rounded border-border accent-brand-green"
                        />
                        <span className="font-sans text-sm text-ink">
                          Billing address is the same as shipping address
                        </span>
                      </label>

                      <AnimatePresence initial={false}>
                        {!sameAsShipping && (
                          <motion.div
                            initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
                            transition={{
                              duration: reducedMotion ? 0 : 0.25,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="overflow-hidden"
                          >
                            <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                              <FloatingInput
                                id="chk-bill-line1"
                                label="Billing Street Address"
                                required
                                value={billingLine1}
                                onChange={(e) => setBillingLine1(e.target.value)}
                                error={fieldErrors.billingLine1}
                                isValid={isBillLine1Valid}
                                showValidation={Boolean(stepValidationAttempted[1])}
                                containerClassName="sm:col-span-3"
                              />
                              <FloatingInput
                                id="chk-bill-city"
                                label="Billing City"
                                required
                                value={billingCity}
                                onChange={(e) => setBillingCity(e.target.value)}
                                error={fieldErrors.billingCity}
                                isValid={isBillCityValid}
                                showValidation={Boolean(stepValidationAttempted[1])}
                              />
                              <FloatingInput
                                id="chk-bill-state"
                                label="Billing State"
                                required
                                value={billingState}
                                onChange={(e) => setBillingState(e.target.value)}
                                error={fieldErrors.billingState}
                                isValid={isBillStateValid}
                                showValidation={Boolean(stepValidationAttempted[1])}
                              />
                              <FloatingInput
                                id="chk-bill-pin"
                                label="Billing PIN Code"
                                inputMode="numeric"
                                maxLength={6}
                                required
                                value={billingPincode}
                                onChange={(e) =>
                                  setBillingPincode(e.target.value.replace(/\D/g, ''))
                                }
                                error={fieldErrors.billingPincode}
                                isValid={isBillPinValid}
                                showValidation={Boolean(stepValidationAttempted[1])}
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* 03. Delivery Options */}
                  <div className="bg-white border border-border rounded-[4px] p-5 sm:p-7 space-y-4">
                    <div className="border-b border-border pb-4">
                      <h2 className="font-serif text-2xl sm:text-[28px] font-medium text-ink">
                        03. Delivery Options
                      </h2>
                      <p className="mt-1 font-sans text-xs sm:text-sm text-ink-secondary">
                        Choose how you'd like your order delivered.
                      </p>
                    </div>

                    {wcActive && wcRates.length > 0 && wcShippingPkg ? (
                      <div role="radiogroup" aria-label="Shipping method" className="grid grid-cols-1 gap-3">
                        {wcRates.map((rate) => {
                          const rateAmount = parseMinorUnitPrice(
                            rate.price,
                            rate.currency_minor_unit ?? wcMinor
                          );
                          return (
                            <CheckoutRadioCard
                              key={rate.rate_id}
                              name="deliveryRate"
                              selected={rate.selected}
                              onSelect={() => {
                                void selectShippingRate(wcShippingPkg.package_id, rate.rate_id);
                              }}
                              title={rate.name}
                              description={
                                [rate.description, rate.delivery_time].filter(Boolean).join(' · ') ||
                                'Coordinated pan-India courier dispatch.'
                              }
                              priceLabel={rateAmount === 0 ? 'Complimentary' : formatPrice(rateAmount)}
                              priceHighlight={rateAmount === 0}
                              icon={<Truck className="w-4 h-4" />}
                            />
                          );
                        })}
                      </div>
                    ) : (
                      <div
                        role="radiogroup"
                        aria-label="Delivery options"
                        className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
                      >
                        <CheckoutRadioCard
                          name="deliveryOption"
                          selected={deliveryOption === 'standard'}
                          onSelect={() => setDeliveryOption('standard')}
                          title="Standard Dispatch"
                          description="Pan-India courier coordination with protective garment packaging."
                          priceLabel={
                            subtotal >= FREE_SHIPPING_THRESHOLD ? 'Complimentary' : formatPrice(150)
                          }
                          priceHighlight={subtotal >= FREE_SHIPPING_THRESHOLD}
                          icon={<Truck className="w-4 h-4" />}
                        />
                        <CheckoutRadioCard
                          name="deliveryOption"
                          selected={deliveryOption === 'express'}
                          onSelect={() => setDeliveryOption('express')}
                          title="Express Priority"
                          description="Priority atelier quality check, packing, and expedited dispatch."
                          priceLabel={formatPrice(299)}
                          icon={<Truck className="w-4 h-4" />}
                        />
                      </div>
                    )}

                    <div className="pt-3 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        onClick={() => setCurrentStep(0)}
                        className="w-full sm:w-auto"
                      >
                        Back to Contact
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="lg"
                        onClick={() => void handleContinueFromStep(2)}
                        className="w-full sm:w-auto h-12"
                      >
                        <span>Continue to Payment</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 2: 04. PAYMENT METHOD & SPECIAL INSTRUCTIONS */}
              {currentStep === 2 && (
                <motion.div
                  key="step-payment"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-white border border-border rounded-[4px] p-5 sm:p-7 space-y-5"
                >
                  <div className="border-b border-border pb-4">
                    <h2 className="font-serif text-2xl sm:text-[28px] font-medium text-ink">
                      04. Payment Method
                    </h2>
                    <p className="mt-1 font-sans text-xs sm:text-sm text-ink-secondary">
                      Choose your preferred payment method.
                    </p>
                  </div>

                  <div role="radiogroup" aria-label="Payment method" className="space-y-3">
                    {availablePaymentMethods.map((method) => {
                      const icon =
                        method.id === 'cod' ? (
                          <Wallet className="w-4 h-4" />
                        ) : method.id.includes('phonepe') ? (
                          <Smartphone className="w-4 h-4" />
                        ) : (
                          <CreditCard className="w-4 h-4" />
                        );
                      return (
                        <CheckoutRadioCard
                          key={method.id}
                          name="paymentMethod"
                          selected={paymentMethod === method.id}
                          onSelect={() => setPaymentMethod(method.id)}
                          title={method.label}
                          description={
                            method.id === 'cod'
                              ? 'Confirm your order now and settle payment in cash or UPI upon delivery. Order confirmation does not mark prepaid settlement.'
                              : method.description
                          }
                          icon={icon}
                          badgeText={method.id === 'cod' ? 'Pay on Delivery' : 'Online'}
                        />
                      );
                    })}
                  </div>

                  {/* Special Instructions */}
                  <div className="pt-3 border-t border-border space-y-2">
                    <label
                      htmlFor="chk-notes"
                      className="block font-serif text-lg font-medium text-ink"
                    >
                      Special Instructions
                    </label>
                    <textarea
                      id="chk-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any delivery preferences or special instructions?"
                      className={cn(
                        'w-full p-3.5 rounded-[4px] border border-border bg-ivory/25 font-sans text-sm text-ink placeholder:text-ink-secondary/70',
                        'focus:outline-none focus:border-brand-green focus:bg-white transition-colors'
                      )}
                    />
                  </div>

                  <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={() => setCurrentStep(1)}
                      className="w-full sm:w-auto"
                    >
                      Back to Delivery
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="lg"
                      onClick={() => void handleContinueFromStep(3)}
                      className="w-full sm:w-auto h-12"
                    >
                      <span>Review Order</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: FINAL REVIEW & PLACE ORDER */}
              {currentStep === 3 && (
                <motion.div
                  key="step-review"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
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
                      pincode: cleanPinDigits || pincode.trim(),
                      country: country.trim(),
                      sameAsShipping,
                      billingLine1: billingLine1.trim() || undefined,
                      billingCity: billingCity.trim() || undefined,
                      billingState: billingState.trim() || undefined,
                      billingPincode: billingPincode.replace(/\D/g, '') || undefined,
                    }}
                    deliveryLabel={deliveryLabel}
                    shippingFee={shippingFee}
                    paymentMethod={paymentMethod}
                    notes={notes.trim() || undefined}
                    items={checkoutItems}
                    discount={catalogDiscount}
                    couponDiscount={couponDiscount}
                    couponCode={appliedCoupon}
                    total={total}
                    isSubmitting={isSubmitting}
                    submissionError={submissionError}
                    onEditStep={(stepIdx) => setCurrentStep(stepIdx)}
                    onBack={() => setCurrentStep(2)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Sticky Luxury Order Summary Sidebar (Desktop >= lg) */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: reducedMotion ? 0 : 0.1,
              duration: reducedMotion ? 0 : 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="hidden lg:block lg:col-span-5 xl:col-span-4"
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
              taxAmount={wcTaxAmount}
              total={total}
              isSubmitting={isSubmitting}
              hideSubmitButton={currentStep < 3}
              isBuyNowMode={isBuyNowMode}
              onUpdateQuantity={(id, qty) => void updateQuantity(id, qty)}
              onCouponInputChange={setCouponInput}
              onApplyCoupon={() => void handleApplyCoupon()}
              onRemoveCoupon={() => void handleRemoveCoupon()}
            />

            <div className="mt-4 flex items-center justify-center gap-2 font-sans text-[11px] text-ink-secondary">
              <ShieldCheck className="w-4 h-4 text-brand-green shrink-0" aria-hidden="true" />
              <span>Official Smart Fashion Stores order confirmation & PDF invoice</span>
            </div>
          </motion.div>
        </form>
      </div>
    </section>
  );
}
