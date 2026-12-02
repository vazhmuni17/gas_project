import React, { useEffect, useState } from 'react';
import { adminApi } from '../utils/api';
import { CMSContent } from '../types';
import {
  Plus,
  Edit3,
  Trash2,
  Save,
  X,
  Gift,
  Tag,
  Percent,
  Calendar,
  Check,
  Sparkles,
  Info,
  DollarSign,
  Upload,
} from 'lucide-react';

type Promotion = CMSContent['promotions'][number];

type PromotionForm = Partial<Promotion>;

const DEFAULT_PROMOTION: PromotionForm = {
  title: '',
  description: '',
  bannerUrl: '/images/banners/offers-hero-gift.png',
  mobileBannerUrl: '/images/banners/offers-hero-gift.png',
  thumbnailUrl: '/images/banners/offers-hero-gift.png',
  couponCode: '',
  discountType: 'Percentage',
  discountValue: 0,
  minOrderValue: 0,
  maxDiscount: 0,
  priority: 1,
  status: 'Active',
  termsAndConditions: 'Terms and conditions apply.',
  startDate: new Date().toISOString().slice(0, 10),
  endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  autoPublish: true,
  autoExpire: true,
  eligibilityCriteria: {
    customerTiers: ['New Customers'],
    products: [],
    categories: [],
    branches: [],
    locations: [],
  },
  analytics: {
    views: 0,
    clicks: 0,
    redemptions: 0,
    revenue: 0,
  },
  isActive: true,
};

const promotionTypes: Promotion['type'][] = [
  'Festival Offers',
  'Cashback Offers',
  'Referral Offers',
  'Coupon Campaigns',
  'Flash Sales',
  'Limited-Time Discounts',
];

const promotionStatuses: Promotion['status'][] = ['Active', 'Inactive', 'Archived', 'Draft'];

const buildPromotionPayload = (form: PromotionForm): PromotionForm => ({
  ...DEFAULT_PROMOTION,
  ...form,
  bannerUrl: form.bannerUrl || DEFAULT_PROMOTION.bannerUrl,
  mobileBannerUrl: form.mobileBannerUrl || form.bannerUrl || DEFAULT_PROMOTION.mobileBannerUrl,
  thumbnailUrl: form.thumbnailUrl || form.bannerUrl || DEFAULT_PROMOTION.thumbnailUrl,
  couponCode: form.couponCode || '',
  discountType: form.discountType || 'Percentage',
  discountValue: form.discountValue ?? 0,
  minOrderValue: form.minOrderValue ?? 0,
  maxDiscount: form.maxDiscount ?? 0,
  priority: form.priority ?? 1,
  status: form.status || 'Draft',
  termsAndConditions: form.termsAndConditions || DEFAULT_PROMOTION.termsAndConditions,
  autoPublish: form.autoPublish ?? true,
  autoExpire: form.autoExpire ?? true,
  eligibilityCriteria: form.eligibilityCriteria || DEFAULT_PROMOTION.eligibilityCriteria,
  analytics: form.analytics || DEFAULT_PROMOTION.analytics,
  isActive: form.isActive ?? true,
});

const safeSaveLocalStorage = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn('LocalStorage save error:', err);
  }
};

const compressImageFile = (file: File, maxWidth = 350, quality = 0.6): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        } else {
          resolve(e.target?.result as string);
        }
      };
      img.onerror = () => resolve(e.target?.result as string);
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
};

export default function OffersView() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<PromotionForm>(DEFAULT_PROMOTION);
  const [isSaving, setIsSaving] = useState(false);
  const [editingPromotionId, setEditingPromotionId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const cached = localStorage.getItem('aaz_promotions_fallback');
    let localData: Promotion[] = [];
    if (cached) {
      try {
        localData = JSON.parse(cached);
      } catch (e) {}
    }

    if (localData.length > 0) {
      setPromotions(localData);
      setLoading(false);
    } else {
      adminApi.getPromotions()
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setPromotions(data as Promotion[]);
            safeSaveLocalStorage('aaz_promotions_fallback', data);
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, []);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setNotification({ text, type });
    window.setTimeout(() => setNotification(null), 3200);
  };

  const openNewPromotion = () => {
    setEditingPromotionId(null);
    setFormData(DEFAULT_PROMOTION);
    setShowForm(true);
  };

  const openEditPromotion = (promotion: Promotion) => {
    setEditingPromotionId(promotion.id);
    setFormData(promotion);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this offer? This action cannot be undone.')) return;
    try {
      await adminApi.deletePromotion(id).catch(() => {});
    } catch (e) {
      // ignore
    }
    setPromotions((current) => {
      const next = current.filter((promo) => promo.id !== id);
      safeSaveLocalStorage('aaz_promotions_fallback', next);
      return next;
    });
    showToast('Offer deleted successfully.', 'success');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressedBase64 = await compressImageFile(file, 600, 0.7);
        setFormData((prev) => ({
          ...prev,
          bannerUrl: compressedBase64,
          mobileBannerUrl: compressedBase64,
          thumbnailUrl: compressedBase64,
        }));
        showToast(`Image selected & optimized: ${file.name}`);
      } catch (err) {
        showToast('Failed to process image file.', 'error');
      }
    }
  };

  const handleSave = async () => {
    if (!formData.title || !formData.title.trim()) {
      showToast('Please enter a title for the offer.', 'error');
      return;
    }

    setIsSaving(true);
    const payload = buildPromotionPayload(formData);
    const newId = editingPromotionId || `OFFER-${Date.now()}`;
    const itemToSave: Promotion = {
      id: newId,
      ...payload,
      title: formData.title.trim(),
      description: formData.description || '',
      type: formData.type || 'Coupon Campaigns',
      status: formData.status || 'Active',
      couponCode: formData.couponCode || '',
      discountType: formData.discountType || 'Percentage',
      discountValue: formData.discountValue ?? 0,
      startDate: formData.startDate || DEFAULT_PROMOTION.startDate,
      endDate: formData.endDate || DEFAULT_PROMOTION.endDate,
      bannerUrl: formData.bannerUrl || DEFAULT_PROMOTION.bannerUrl,
      mobileBannerUrl: formData.bannerUrl || DEFAULT_PROMOTION.bannerUrl,
      thumbnailUrl: formData.bannerUrl || DEFAULT_PROMOTION.bannerUrl,
    } as Promotion;

    try {
      if (editingPromotionId) {
        try {
          await adminApi.updatePromotion(editingPromotionId, payload);
        } catch (e) {
          // ignore API error, fallback to local storage
        }
        setPromotions((current) => {
          const next = current.map((p) => (p.id === editingPromotionId ? itemToSave : p));
          safeSaveLocalStorage('aaz_promotions_fallback', next);
          return next;
        });
        showToast('Offer updated successfully.');
      } else {
        try {
          const created = await adminApi.createPromotion(payload);
          if (created && (created.id || created.data?.id)) {
            itemToSave.id = created.id || created.data?.id;
          }
        } catch (e) {
          // ignore API error, fallback to local storage
        }
        setPromotions((current) => {
          const next = [itemToSave, ...current];
          safeSaveLocalStorage('aaz_promotions_fallback', next);
          return next;
        });
        showToast('Offer created successfully.');
      }

      setShowForm(false);
      setEditingPromotionId(null);
      setFormData(DEFAULT_PROMOTION);
    } catch (error) {
      showToast('Unable to save offer. Please try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-600">Offers & Promotions</p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Manage active offers</h1>
          <p className="max-w-2xl text-sm text-slate-600">Create, edit, and publish promotional coupons and campaigns that appear on the public offers page.</p>
        </div>
        <button
          type="button"
          onClick={openNewPromotion}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/10 transition hover:bg-emerald-500"
        >
          <Plus className="h-4 w-4" /> New Offer
        </button>
      </div>

      {notification && (
        <div className={`rounded-xl border p-4 text-sm ${notification.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-800'}`}>
          {notification.text}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/40">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Offers list</h2>
              <p className="text-sm text-slate-500">Manage active campaigns and coupon codes for your website visitors.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">{loading ? 'Loading…' : `${promotions.length} offers`}</span>
          </div>

          {loading ? (
            <div className="rounded-3xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">Loading offers from the API…</div>
          ) : promotions.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">No offers found. Use the "New Offer" button to create one.</div>
          ) : (
            <div className="space-y-4">
              {promotions.map((promotion) => (
                <div key={promotion.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-3">
                      {promotion.bannerUrl && (
                        <img
                          src={promotion.bannerUrl}
                          alt={promotion.title}
                          className="h-14 w-14 rounded-2xl object-cover border border-slate-200 shadow-sm shrink-0"
                        />
                      )}
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{promotion.title}</p>
                        <p className="mt-1 text-sm text-slate-600">{promotion.description}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
                      <span className="rounded-full bg-white px-3 py-1 shadow-sm">{promotion.type}</span>
                      <span className="rounded-full bg-white px-3 py-1 shadow-sm">{promotion.status}</span>
                      <span className="rounded-full bg-white px-3 py-1 shadow-sm">{promotion.couponCode || 'No code'}</span>
                      <span className="rounded-full bg-white px-3 py-1 shadow-sm">{promotion.startDate} → {promotion.endDate}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 shadow-sm"><Tag className="h-4 w-4 text-emerald-600" /> {promotion.discountType} {promotion.discountValue}%</span>
                      <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 shadow-sm"><DollarSign className="h-4 w-4 text-slate-500" /> Min ₹{promotion.minOrderValue}</span>
                      <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 shadow-sm"><Sparkles className="h-4 w-4 text-slate-500" /> Priority {promotion.priority}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditPromotion(promotion)}
                        className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(promotion.id)}
                        className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/40">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">{showForm ? (editingPromotionId ? 'Edit Offer' : 'Create Offer') : 'Offer editor'}</h2>
              <p className="text-sm text-slate-500">Add or update the details that appear on the client-facing offers page.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm((current) => !current)}
              className="rounded-full bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              {showForm ? 'Close' : 'Open'}
            </button>
          </div>

          {showForm ? (
            <div className="space-y-4">
              {/* Offer Banner / Image Upload (Local Device) */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Offer Banner Image</label>
                <div className="flex items-center gap-3">
                  {formData.bannerUrl && (
                    <img
                      src={formData.bannerUrl}
                      alt="Offer preview"
                      className="h-16 w-24 rounded-2xl object-cover border border-slate-200 shadow-sm shrink-0"
                    />
                  )}
                  <label className="flex-1 cursor-pointer rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-3 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <div className="flex flex-col items-center justify-center gap-1">
                      <Upload className="h-5 w-5 text-emerald-600" />
                      <span className="text-xs font-semibold text-slate-700">
                        {formData.bannerUrl ? 'Change Image (Local Device)' : 'Upload Image from Local Device'}
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Title</label>
                <input
                  value={formData.title || ''}
                  onChange={(event) => setFormData((prev) => ({ ...prev, title: event.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  placeholder="Example: 20% off LPG refill"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Description</label>
                <textarea
                  value={formData.description || ''}
                  onChange={(event) => setFormData((prev) => ({ ...prev, description: event.target.value }))}
                  rows={4}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  placeholder="Short promotion details for customers"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Coupon Code</label>
                  <input
                    value={formData.couponCode || ''}
                    onChange={(event) => setFormData((prev) => ({ ...prev, couponCode: event.target.value }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Type</label>
                  <select
                    value={formData.type || 'Coupon Campaigns'}
                    onChange={(event) => setFormData((prev) => ({ ...prev, type: event.target.value as Promotion['type'] }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    {promotionTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Discount Type</label>
                  <select
                    value={formData.discountType || 'Percentage'}
                    onChange={(event) => setFormData((prev) => ({ ...prev, discountType: event.target.value as Promotion['discountType'] }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="Percentage">Percentage</option>
                    <option value="Flat Rate">Flat Rate</option>
                    <option value="Buy 1 Get 1">Buy 1 Get 1</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Discount Value</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.discountValue ?? 0}
                    onChange={(event) => setFormData((prev) => ({ ...prev, discountValue: Number(event.target.value) }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Start date</label>
                  <input
                    type="date"
                    value={formData.startDate || DEFAULT_PROMOTION.startDate}
                    onChange={(event) => setFormData((prev) => ({ ...prev, startDate: event.target.value }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">End date</label>
                  <input
                    type="date"
                    value={formData.endDate || DEFAULT_PROMOTION.endDate}
                    onChange={(event) => setFormData((prev) => ({ ...prev, endDate: event.target.value }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Status</label>
                  <select
                    value={formData.status || 'Draft'}
                    onChange={(event) => setFormData((prev) => ({ ...prev, status: event.target.value as Promotion['status'] }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    {promotionStatuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Priority</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.priority ?? 1}
                    onChange={(event) => setFormData((prev) => ({ ...prev, priority: Number(event.target.value) }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Minimum order</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.minOrderValue ?? 0}
                    onChange={(event) => setFormData((prev) => ({ ...prev, minOrderValue: Number(event.target.value) }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Max discount</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.maxDiscount ?? 0}
                    onChange={(event) => setFormData((prev) => ({ ...prev, maxDiscount: Number(event.target.value) }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-3">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save className="h-4 w-4" /> {editingPromotionId ? 'Update Offer' : 'Create Offer'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingPromotionId(null);
                    setFormData(DEFAULT_PROMOTION);
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  <X className="h-4 w-4" /> Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">
              Use the editor to create or update the offers that are displayed publicly.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
