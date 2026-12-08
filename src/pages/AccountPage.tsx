import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Check, KeyRound, MapPin, Package, ShieldCheck, User } from 'lucide-react';
import { AccountLayout } from '@/components/account/AccountLayout';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { useCustomerStore, type CustomerAddress } from '@/store/useCustomerStore';
import { formatPrice } from '@/utils/format';

export default function AccountPage({ defaultTab = 'overview' }: { defaultTab?: string } = {}) {
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || defaultTab;

  const {
    isAuthenticated,
    isBootstrapping,
    isLoading,
    error,
    profile,
    billingAddress,
    shippingAddress,
    orders,
    updateProfile,
    changePassword,
    fetchAddresses,
    saveAddress,
    fetchOrders,
    clearError,
  } = useCustomerStore();

  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [profileMessage, setProfileMessage] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [addressType, setAddressType] = useState<'billing' | 'shipping'>('shipping');
  const [addressForm, setAddressForm] = useState<CustomerAddress>(shippingAddress);
  const [addressMessage, setAddressMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    queueMicrotask(() => {
      setFullName(profile.fullName);
      setPhone(profile.phone);
    });
  }, [profile]);

  useEffect(() => {
    if (isAuthenticated) {
      void fetchOrders(1, 5);
      void fetchAddresses();
    }
  }, [isAuthenticated, fetchOrders, fetchAddresses]);

  useEffect(() => {
    queueMicrotask(() => {
      setAddressForm(addressType === 'billing' ? billingAddress : shippingAddress);
    });
  }, [addressType, billingAddress, shippingAddress]);

  if (isBootstrapping) {
    return (
      <section className="py-12 sm:py-16 bg-ivory min-h-[75vh]">
        <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-sans text-sm text-ink-secondary">Loading your account...</p>
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: '/account' }} replace />;
  }

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    setProfileMessage(null);
    try {
      await updateProfile({ fullName: fullName.trim(), phone: phone.trim() });
      setProfileMessage('Profile details updated.');
    } catch {
      // handled by store
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);

    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setPasswordError('New password must be at least 8 characters with letters and numbers.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage('Password updated successfully.');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Unable to change password.');
    }
  };

  const handleAddressSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    setAddressMessage(null);
    try {
      await saveAddress(addressType, addressForm);
      setAddressMessage(
        `${addressType === 'billing' ? 'Billing' : 'Shipping'} address saved to your account.`
      );
    } catch {
      // handled by store
    }
  };

  return (
    <section className="py-10 sm:py-14 bg-ivory min-h-[75vh]">
      <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'My Account' }]} />

        <AccountLayout>
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="bg-white border border-border rounded-[6px] p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-3 border-b border-border pb-4">
                  <User className="w-5 h-5 text-brand-green" />
                  <div>
                    <h1 className="font-serif text-2xl font-medium text-ink">My Profile</h1>
                    <p className="font-sans text-xs text-ink-secondary">
                      Update your personal details linked to your WooCommerce account.
                    </p>
                  </div>
                </div>

                {error && (
                  <div className="p-3 rounded-[4px] bg-red-50 border border-red-200 text-xs font-sans text-red-700">
                    {error}
                  </div>
                )}

                {profileMessage && (
                  <div className="p-3 rounded-[4px] bg-emerald-50 border border-emerald-200 text-xs font-sans text-emerald-800 flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    <span>{profileMessage}</span>
                  </div>
                )}

                <form onSubmit={handleProfileSubmit} className="space-y-4 max-w-lg">
                  <div>
                    <label className="block font-sans text-xs font-medium text-ink mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                    />
                  </div>

                  <div>
                    <label className="block font-sans text-xs font-medium text-ink mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      disabled
                      value={profile?.email ?? ''}
                      className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-ivory font-sans text-sm text-ink-secondary"
                    />
                  </div>

                  <div>
                    <label className="block font-sans text-xs font-medium text-ink mb-1.5">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                    />
                  </div>

                  <Button type="submit" variant="primary" disabled={isLoading}>
                    {isLoading ? 'Saving...' : 'Save Profile'}
                  </Button>
                </form>
              </div>

              <div className="bg-white border border-border rounded-[6px] p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-3 border-b border-border pb-4">
                  <KeyRound className="w-5 h-5 text-brand-green" />
                  <div>
                    <h2 className="font-serif text-xl font-medium text-ink">Change Password</h2>
                    <p className="font-sans text-xs text-ink-secondary">
                      Use at least 8 characters with letters and numbers.
                    </p>
                  </div>
                </div>

                {passwordError && (
                  <div className="p-3 rounded-[4px] bg-red-50 border border-red-200 text-xs font-sans text-red-700">
                    {passwordError}
                  </div>
                )}

                {passwordMessage && (
                  <div className="p-3 rounded-[4px] bg-emerald-50 border border-emerald-200 text-xs font-sans text-emerald-800 flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    <span>{passwordMessage}</span>
                  </div>
                )}

                <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-lg">
                  <div>
                    <label className="block font-sans text-xs font-medium text-ink mb-1.5">
                      Current Password
                    </label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                    />
                  </div>
                  <div>
                    <label className="block font-sans text-xs font-medium text-ink mb-1.5">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                    />
                  </div>
                  <div>
                    <label className="block font-sans text-xs font-medium text-ink mb-1.5">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                    />
                  </div>
                  <Button type="submit" variant="outline" disabled={isLoading}>
                    {isLoading ? 'Updating...' : 'Update Password'}
                  </Button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="bg-white border border-border rounded-[6px] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-brand-green" />
                  <div>
                    <h1 className="font-serif text-2xl font-medium text-ink">Saved Addresses</h1>
                    <p className="font-sans text-xs text-ink-secondary">
                      Manage your WooCommerce billing and shipping addresses.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAddressType('shipping')}
                    className={`px-3 py-1.5 rounded-[4px] font-sans text-xs border ${
                      addressType === 'shipping'
                        ? 'bg-brand-green text-white border-brand-green'
                        : 'bg-white text-ink border-border'
                    }`}
                  >
                    Shipping Address
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddressType('billing')}
                    className={`px-3 py-1.5 rounded-[4px] font-sans text-xs border ${
                      addressType === 'billing'
                        ? 'bg-brand-green text-white border-brand-green'
                        : 'bg-white text-ink border-border'
                    }`}
                  >
                    Billing Address
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-[4px] bg-red-50 border border-red-200 text-xs font-sans text-red-700">
                  {error}
                </div>
              )}

              {addressMessage && (
                <div className="p-3 rounded-[4px] bg-emerald-50 border border-emerald-200 text-xs font-sans text-emerald-800 flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>{addressMessage}</span>
                </div>
              )}

              <form onSubmit={handleAddressSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-xs font-medium text-ink mb-1.5">
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    value={addressForm.first_name}
                    onChange={(e) => setAddressForm({ ...addressForm, first_name: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                  />
                </div>
                <div>
                  <label className="block font-sans text-xs font-medium text-ink mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={addressForm.last_name}
                    onChange={(e) => setAddressForm({ ...addressForm, last_name: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-sans text-xs font-medium text-ink mb-1.5">
                    Address Line 1
                  </label>
                  <input
                    type="text"
                    required
                    value={addressForm.address_1}
                    onChange={(e) => setAddressForm({ ...addressForm, address_1: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-sans text-xs font-medium text-ink mb-1.5">
                    Address Line 2 (Optional)
                  </label>
                  <input
                    type="text"
                    value={addressForm.address_2}
                    onChange={(e) => setAddressForm({ ...addressForm, address_2: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                  />
                </div>
                <div>
                  <label className="block font-sans text-xs font-medium text-ink mb-1.5">City</label>
                  <input
                    type="text"
                    required
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                  />
                </div>
                <div>
                  <label className="block font-sans text-xs font-medium text-ink mb-1.5">
                    State
                  </label>
                  <input
                    type="text"
                    required
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                  />
                </div>
                <div>
                  <label className="block font-sans text-xs font-medium text-ink mb-1.5">
                    PIN Code
                  </label>
                  <input
                    type="text"
                    required
                    value={addressForm.postcode}
                    onChange={(e) => setAddressForm({ ...addressForm, postcode: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                  />
                </div>
                <div>
                  <label className="block font-sans text-xs font-medium text-ink mb-1.5">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-[4px] border border-border bg-white font-sans text-sm text-ink focus:outline-none focus:border-brand-green"
                  />
                </div>
                <div className="sm:col-span-2 pt-2">
                  <Button type="submit" variant="primary" disabled={isLoading}>
                    {isLoading
                      ? 'Saving Address...'
                      : `Save ${addressType === 'billing' ? 'Billing' : 'Shipping'} Address`}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="bg-white border border-border rounded-[6px] p-6 sm:p-8 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-sans text-brand-green">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verified Customer Account</span>
                </div>
                <h1 className="font-serif text-3xl font-medium text-ink">
                  Welcome back, {profile?.fullName}
                </h1>
                <p className="font-sans text-sm text-ink-secondary">
                  Manage your profile, saved billing and shipping addresses, and track your
                  WooCommerce orders.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button asChild variant="primary">
                    <Link to="/orders">View My Orders</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link to="/account?tab=addresses">Manage Addresses</Link>
                  </Button>
                </div>
              </div>

              <div className="bg-white border border-border rounded-[6px] p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-brand-green" />
                    <h2 className="font-serif text-xl font-medium text-ink">Recent Orders</h2>
                  </div>
                  <Link to="/orders" className="font-sans text-xs text-brand-green hover:underline">
                    View all
                  </Link>
                </div>

                {orders.length === 0 ? (
                  <p className="font-sans text-sm text-ink-secondary">
                    You have not placed any orders yet.
                  </p>
                ) : (
                  <div className="divide-y divide-border">
                    {orders.slice(0, 3).map((order) => (
                      <div
                        key={order.orderId}
                        className="py-3 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-sans text-sm font-medium text-ink">
                            Order #{order.orderId}
                          </p>
                          <p className="font-sans text-xs text-ink-secondary">
                            {new Date(order.createdAt).toLocaleDateString('en-IN')} · {order.status}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-sans text-sm font-medium text-ink">
                            {formatPrice(order.total)}
                          </span>
                          <Link
                            to={`/orders/${order.orderId}`}
                            className="font-sans text-xs text-brand-green hover:underline"
                          >
                            Details
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </AccountLayout>
      </div>
    </section>
  );
}
