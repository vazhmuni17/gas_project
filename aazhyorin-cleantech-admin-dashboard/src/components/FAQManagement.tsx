import React, { useMemo, useState } from 'react';
import { adminApi } from '../utils/api';
import { CMSContent } from '../types';
import { Plus, Edit3, Trash2, Check, X, Search, Tag } from 'lucide-react';

interface FAQManagementProps {
  cms: Partial<CMSContent>;
  setCms: React.Dispatch<React.SetStateAction<Partial<CMSContent>>>;
  triggerToast: (message: string, type: 'success' | 'error') => void;
}

const DEFAULT_FAQ = {
  question: '',
  answer: '',
  category: 'General',
  searchKeywords: [],
  sortOrder: 0,
  isActive: true,
};

const FAQ_CATEGORIES = [
  'General',
  'EcoFuel Cylinders',
  'Plastic Waste Collection',
  'Rewards & Referrals',
  'Billing & Payments',
  'Safety',
  'Delivery',
];

export default function FAQManagement({ cms, setCms, triggerToast }: FAQManagementProps) {
  const FAQs = cms.faqs ?? [];
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqForm, setFaqForm] = useState<Partial<CMSContent['faqs'][number]>>(DEFAULT_FAQ);
  const [isSaving, setIsSaving] = useState(false);

  const filteredFaqs = useMemo(
    () => FAQs.filter((faq) => {
      const query = searchTerm.toLowerCase().trim();
      if (!query) return true;
      return (
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query) ||
        faq.category.toLowerCase().includes(query) ||
        (faq.searchKeywords ?? []).some((keyword) => keyword.toLowerCase().includes(query))
      );
    }),
    [FAQs, searchTerm],
  );

  const resetForm = () => {
    setEditingFaqId(null);
    setFaqForm(DEFAULT_FAQ);
  };

  const openCreateForm = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const openEditForm = (faq: CMSContent['faqs'][number]) => {
    setEditingFaqId(faq.id);
    setFaqForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      searchKeywords: faq.searchKeywords,
      sortOrder: faq.sortOrder,
      isActive: faq.isActive,
    });
    setIsFormOpen(true);
  };

  const handleSaveFaq = async () => {
    if (!faqForm.question?.trim() || !faqForm.answer?.trim()) {
      triggerToast('Question and answer are required.', 'error');
      return;
    }
    setIsSaving(true);

    const payload = {
      question: faqForm.question.trim(),
      answer: faqForm.answer.trim(),
      category: faqForm.category || 'General',
      searchKeywords: faqForm.searchKeywords || [],
      sortOrder: faqForm.sortOrder ?? 0,
      isActive: faqForm.isActive ?? true,
    };

    try {
      if (editingFaqId) {
        const updatedFaq = await adminApi.updateFaq(editingFaqId, payload);
        setCms((current) => ({
          ...current,
          faqs: (current.faqs ?? []).map((faq) => (faq.id === editingFaqId ? updatedFaq : faq)),
        }));
        triggerToast('FAQ updated successfully.', 'success');
      } else {
        const createdFaq = await adminApi.createFaq(payload);
        setCms((current) => ({
          ...current,
          faqs: [...(current.faqs ?? []), createdFaq],
        }));
        triggerToast('FAQ created successfully.', 'success');
      }
      setIsFormOpen(false);
      resetForm();
    } catch (error) {
      triggerToast('Unable to save FAQ. Please try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteFaq = async (id: string) => {
    if (!window.confirm('Delete this FAQ? This cannot be undone.')) return;
    try {
      await adminApi.deleteFaq(id);
      setCms((current) => ({
        ...current,
        faqs: (current.faqs ?? []).filter((faq) => faq.id !== id),
      }));
      triggerToast('FAQ deleted successfully.', 'success');
    } catch (error) {
      triggerToast('Could not delete FAQ. Try again later.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-900">Frequently Asked Questions (FAQs)</h3>
          <p className="text-sm text-slate-500">Manage the FAQ collection shown on the public help center.</p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500"
        >
          <Plus className="h-4 w-4" /> New FAQ
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_0.6fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-700">FAQ items</p>
              <p className="text-xs text-slate-500">Edit or delete FAQs that appear on the client FAQ page.</p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search FAQs..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-10 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>
          </div>

          {filteredFaqs.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
              No FAQs match the search. Create a new FAQ or clear the filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredFaqs.map((faq) => (
                <div key={faq.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">Q: {faq.question}</p>
                      <p className="mt-1 text-sm text-slate-600">A: {faq.answer}</p>
                      <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-slate-500">
                        <span className="rounded-full bg-white px-3 py-1 shadow-sm">{faq.category}</span>
                        <span className="rounded-full bg-white px-3 py-1 shadow-sm">{faq.isActive ? 'Active' : 'Inactive'}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditForm(faq)}
                        className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteFaq(faq.id)}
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

        <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-700">{isFormOpen ? (editingFaqId ? 'Edit FAQ' : 'Create FAQ') : 'FAQ Editor'}</p>
              <p className="text-xs text-slate-500">Publish changes immediately to the client FAQ page.</p>
            </div>
            <button
              type="button"
              onClick={() => setIsFormOpen((current) => !current)}
              className="rounded-full bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              {isFormOpen ? 'Close' : 'Open'}
            </button>
          </div>

          {isFormOpen ? (
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Question</label>
                <textarea
                  rows={3}
                  value={faqForm.question || ''}
                  onChange={(e) => setFaqForm((prev) => ({ ...prev, question: e.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  placeholder="Enter the FAQ question"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Answer</label>
                <textarea
                  rows={4}
                  value={faqForm.answer || ''}
                  onChange={(e) => setFaqForm((prev) => ({ ...prev, answer: e.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  placeholder="Enter the FAQ answer"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Category</label>
                  <select
                    value={faqForm.category || 'General'}
                    onChange={(e) => setFaqForm((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    {FAQ_CATEGORIES.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Status</label>
                  <select
                    value={faqForm.isActive ? 'Active' : 'Inactive'}
                    onChange={(e) => setFaqForm((prev) => ({ ...prev, isActive: e.target.value === 'Active' }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Search keywords</label>
                <input
                  value={(faqForm.searchKeywords ?? []).join(', ')}
                  onChange={(e) =>
                    setFaqForm((prev) => ({
                      ...prev,
                      searchKeywords: e.target.value.split(',').map((keyword) => keyword.trim()).filter(Boolean),
                    }))
                  }
                  placeholder="Comma-separated keywords"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSaveFaq}
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
                >
                  <Check className="h-4 w-4" /> {editingFaqId ? 'Update FAQ' : 'Create FAQ'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsFormOpen(false);
                    resetForm();
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <X className="h-4 w-4" /> Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">
              Open the editor to add or update FAQs that appear in the public FAQ center.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
