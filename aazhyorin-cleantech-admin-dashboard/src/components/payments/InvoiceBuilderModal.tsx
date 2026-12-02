import React, { useState, useEffect } from 'react';
import { Invoice, InvoiceItem } from '../../types/payments';
import { X, Plus, Trash, Calculator, Sparkles, Check } from 'lucide-react';

interface InvoiceBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (invoice: Invoice) => void;
  existingInvoice?: Invoice | null;
}

const PRESET_PRODUCTS = [
  { name: "Domestic Gas Cylinder 10kg", price: 950, gst: 5, hsn: "2711" },
  { name: "Commercial Gas Cylinder 20kg", price: 1850, gst: 18, hsn: "2711" },
  { name: "Industrial Gas Cylinder 50kg", price: 4200, gst: 18, hsn: "2711" },
  { name: "Smart Gas Level Sensor", price: 1200, gst: 18, hsn: "9026" },
  { name: "Bio-gas Kit Setup", price: 12500, gst: 12, hsn: "8405" },
  { name: "Premium Subscription Activation", price: 3000, gst: 18, hsn: "9984" }
];

const PRESET_CUSTOMERS = [
  { id: "CUST-9021", name: "Alaric Sterling", email: "alaric.sterling@protonmail.com", phone: "+234 812 345 6789", gst: "24AAACS9021F1ZP", addr: "14 Kingsway Road, Ikoyi, Lagos" },
  { id: "CUST-4412", name: "Halima Yusuf", email: "halima.yusuf@cleangreen.org", phone: "+234 803 987 6543", gst: "", addr: "42 Crescent Boulevard, Garki, Abuja" },
  { id: "CUST-7856", name: "Chidi Okafor", email: "chidi.okafor@techhub.ng", phone: "+234 905 112 2334", gst: "", addr: "7b Admiralty Way, Lekki Phase 1, Lagos" },
  { id: "CUST-1033", name: "Koffi Mensah", email: "k.mensah@recyclingcorp.gh", phone: "+233 24 555 8989", gst: "GHA-998122-C", addr: "Ring Road Central, Accra Metro" }
];

export default function InvoiceBuilderModal({
  isOpen,
  onClose,
  onSave,
  existingInvoice
}: InvoiceBuilderModalProps) {
  if (!isOpen) return null;

  // Selected client indices
  const [selectedCustomerIndex, setSelectedCustomerIndex] = useState(0);

  // Invoice parameters
  const [invoiceId, setInvoiceId] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().substring(0, 10));
  const [paymentTerms, setPaymentTerms] = useState<Invoice['paymentTerms']>('Net 15');
  const [dueDate, setDueDate] = useState('');
  const [deliveryCharges, setDeliveryCharges] = useState(150);
  const [notes, setNotes] = useState('');
  const [isInterstate, setIsInterstate] = useState(false);

  // Line items
  const [items, setItems] = useState<InvoiceItem[]>([]);

  // Load existing invoice details if editing
  useEffect(() => {
    if (existingInvoice) {
      setInvoiceId(existingInvoice.id);
      setOrderNumber(existingInvoice.orderNumber);
      setInvoiceDate(existingInvoice.invoiceDate);
      setPaymentTerms(existingInvoice.paymentTerms);
      setDueDate(existingInvoice.dueDate);
      setDeliveryCharges(existingInvoice.deliveryCharges);
      setNotes(existingInvoice.notes || '');
      setItems(existingInvoice.items);
      
      const custIdx = PRESET_CUSTOMERS.findIndex(c => c.id === existingInvoice.customerId);
      if (custIdx >= 0) setSelectedCustomerIndex(custIdx);
      setIsInterstate(existingInvoice.igstAmount > 0);
    } else {
      // Create new: generate unique ID
      setInvoiceId(`INV-2026-0${Math.floor(1000 + Math.random() * 9000)}`);
      setOrderNumber(`ORD-${Math.floor(10000 + Math.random() * 90000)}`);
      setItems([
        { id: 'ITEM-01', name: "Domestic Gas Cylinder 10kg", quantity: 1, unitPrice: 950, discountPercent: 0, gstPercent: 5, hsnCode: "2711" }
      ]);
    }
  }, [existingInvoice, isOpen]);

  // Recalculate due date when payment terms or invoice date shifts
  useEffect(() => {
    const daysMap = {
      'Due on Receipt': 0,
      'Net 15': 15,
      'Net 30': 30,
      'Net 45': 45
    };
    const daysToAdd = daysMap[paymentTerms];
    const date = new Date(invoiceDate);
    date.setDate(date.getDate() + daysToAdd);
    setDueDate(date.toISOString().substring(0, 10));
  }, [invoiceDate, paymentTerms]);

  // Add dynamic item line
  const handleAddItem = (presetIdx: number) => {
    const product = PRESET_PRODUCTS[presetIdx];
    const newItem: InvoiceItem = {
      id: `ITEM-${Math.floor(10 + Math.random() * 90)}`,
      name: product.name,
      quantity: 1,
      unitPrice: product.price,
      discountPercent: 0,
      gstPercent: product.gst,
      hsnCode: product.hsn
    };
    setItems([...items, newItem]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length === 1) {
      alert("An invoice must contain at least one product item line.");
      return;
    }
    setItems(items.filter((_, idx) => idx !== index));
  };

  const handleItemPropertyChange = (index: number, key: keyof InvoiceItem, value: any) => {
    const updated = items.map((item, idx) => {
      if (idx === index) {
        return { ...item, [key]: value };
      }
      return item;
    });
    setItems(updated);
  };

  // Perform calculations in-place
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  
  const discountAmount = items.reduce((sum, item) => {
    const totalLinePrice = item.quantity * item.unitPrice;
    return sum + (totalLinePrice * (item.discountPercent / 100));
  }, 0);

  const totalGst = items.reduce((sum, item) => {
    const linePrice = item.quantity * item.unitPrice;
    const lineDisc = linePrice * (item.discountPercent / 100);
    const netLine = linePrice - lineDisc;
    return sum + (netLine * (item.gstPercent / 100));
  }, 0);

  const cgstAmount = isInterstate ? 0 : totalGst / 2;
  const sgstAmount = isInterstate ? 0 : totalGst / 2;
  const igstAmount = isInterstate ? totalGst : 0;

  const totalAmount = subtotal - discountAmount + totalGst + Number(deliveryCharges);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const customer = PRESET_CUSTOMERS[selectedCustomerIndex];

    const finalInvoice: Invoice = {
      id: invoiceId,
      orderNumber,
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      customerGst: customer.gst || undefined,
      billingAddress: customer.addr,
      deliveryAddress: customer.addr,
      invoiceDate,
      dueDate,
      paymentTerms,
      items,
      subtotal,
      discountAmount,
      cgstAmount,
      sgstAmount,
      igstAmount,
      deliveryCharges: Number(deliveryCharges),
      totalAmount,
      paidAmount: existingInvoice ? existingInvoice.paidAmount : 0,
      outstandingAmount: existingInvoice ? (totalAmount - existingInvoice.paidAmount) : totalAmount,
      status: existingInvoice ? existingInvoice.status : 'Pending',
      notes
    };

    onSave(finalInvoice);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="h-4.5 w-4.5 text-[#16A34A]" />
            <h3 className="font-bold text-slate-800 text-sm">
              {existingInvoice ? 'Edit Existing GST Invoice' : 'Generate Professional GST-Compliant Invoice'}
            </h3>
          </div>
          <button 
            id="close-builder-btn"
            onClick={onClose} 
            className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-full transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Customer selector */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Select Customer Profile</label>
              <select
                value={selectedCustomerIndex}
                onChange={(e) => setSelectedCustomerIndex(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-200 focus:border-[#16A34A] focus:outline-none rounded-xl bg-slate-50 font-semibold text-slate-700"
              >
                {PRESET_CUSTOMERS.map((c, idx) => (
                  <option key={c.id} value={idx}>{c.name} ({c.id})</option>
                ))}
              </select>
            </div>

            {/* Invoice Ref */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Invoice ID Reference</label>
              <input 
                type="text" 
                required
                value={invoiceId} 
                onChange={(e) => setInvoiceId(e.target.value)}
                placeholder="INV-2026-0001"
                className="w-full px-3 py-2 border border-slate-200 focus:border-[#16A34A] focus:outline-none rounded-xl font-mono"
              />
            </div>

            {/* Order Ref */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Order Number Reference</label>
              <input 
                type="text" 
                required
                value={orderNumber} 
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="ORD-99212"
                className="w-full px-3 py-2 border border-slate-200 focus:border-[#16A34A] focus:outline-none rounded-xl font-mono"
              />
            </div>

            {/* Invoice Date */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Invoice Generation Date</label>
              <input 
                type="date" 
                required
                value={invoiceDate} 
                onChange={(e) => setInvoiceDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 focus:border-[#16A34A] focus:outline-none rounded-xl font-mono"
              />
            </div>

            {/* Payment Terms */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Payment Terms</label>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value as any)}
                className="w-full px-3 py-2 border border-slate-200 focus:border-[#16A34A] focus:outline-none rounded-xl bg-slate-50 text-slate-700 font-semibold"
              >
                <option value="Due on Receipt">Due on Receipt</option>
                <option value="Net 15">Net 15 Days</option>
                <option value="Net 30">Net 30 Days</option>
                <option value="Net 45">Net 45 Days</option>
              </select>
            </div>

            {/* Due Date (calculated) */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Payment Due Date</label>
              <input 
                type="text" 
                disabled
                value={dueDate} 
                className="w-full px-3 py-2 border border-slate-200 bg-slate-100 text-slate-500 rounded-xl font-mono cursor-not-allowed"
              />
            </div>
          </div>

          {/* Quick Preset Products Loader */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150 space-y-2">
            <p className="font-bold text-slate-800 text-[10px] uppercase tracking-wider flex items-center gap-1.5 text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-[#16A34A]" /> Click to Quick-Load Standard Products
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_PRODUCTS.map((p, idx) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => handleAddItem(idx)}
                  className="px-2.5 py-1.5 bg-white hover:bg-green-50 border border-slate-200 text-slate-700 hover:text-[#16A34A] hover:border-[#16A34A] text-[10px] rounded-lg font-semibold flex items-center gap-1 transition-all cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>{p.name} (₹{p.price})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Table of dynamic line items */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase tracking-wider text-[9px]">
                  <th className="p-3 w-1/3">Item Details</th>
                  <th className="p-3">HSN Code</th>
                  <th className="p-3">Quantity</th>
                  <th className="p-3">Unit Price (₹)</th>
                  <th className="p-3">Disc (%)</th>
                  <th className="p-3">GST (%)</th>
                  <th className="p-3 text-right">Row Total</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {items.map((item, index) => {
                  const linePrice = item.quantity * item.unitPrice;
                  const lineDisc = linePrice * (item.discountPercent / 100);
                  const netLine = linePrice - lineDisc;
                  const taxAmt = netLine * (item.gstPercent / 100);
                  const rowTotal = netLine + taxAmt;

                  return (
                    <tr key={index} className="hover:bg-slate-50/20">
                      <td className="p-2">
                        <input 
                          type="text" 
                          required
                          value={item.name}
                          onChange={(e) => handleItemPropertyChange(index, 'name', e.target.value)}
                          placeholder="Product Name"
                          className="w-full px-2 py-1.5 border border-slate-200 focus:outline-none focus:border-[#16A34A] rounded-lg font-semibold"
                        />
                      </td>
                      <td className="p-2">
                        <input 
                          type="text" 
                          required
                          value={item.hsnCode}
                          onChange={(e) => handleItemPropertyChange(index, 'hsnCode', e.target.value)}
                          placeholder="HSN"
                          className="w-16 px-2 py-1.5 border border-slate-200 focus:outline-none focus:border-[#16A34A] rounded-lg font-mono text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input 
                          type="number" 
                          required
                          min={1}
                          value={item.quantity}
                          onChange={(e) => handleItemPropertyChange(index, 'quantity', Number(e.target.value))}
                          className="w-14 px-2 py-1.5 border border-slate-200 focus:outline-none focus:border-[#16A34A] rounded-lg font-bold text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input 
                          type="number" 
                          required
                          min={0}
                          value={item.unitPrice}
                          onChange={(e) => handleItemPropertyChange(index, 'unitPrice', Number(e.target.value))}
                          className="w-20 px-2 py-1.5 border border-slate-200 focus:outline-none focus:border-[#16A34A] rounded-lg font-mono text-right"
                        />
                      </td>
                      <td className="p-2">
                        <input 
                          type="number" 
                          required
                          min={0}
                          max={100}
                          value={item.discountPercent}
                          onChange={(e) => handleItemPropertyChange(index, 'discountPercent', Number(e.target.value))}
                          className="w-12 px-2 py-1.5 border border-slate-200 focus:outline-none focus:border-[#16A34A] rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <select
                          value={item.gstPercent}
                          onChange={(e) => handleItemPropertyChange(index, 'gstPercent', Number(e.target.value))}
                          className="w-14 px-1 py-1.5 border border-slate-200 focus:outline-none focus:border-[#16A34A] bg-white rounded-lg text-center"
                        >
                          <option value="0">0%</option>
                          <option value="5">5%</option>
                          <option value="12">12%</option>
                          <option value="18">18%</option>
                        </select>
                      </td>
                      <td className="p-2 text-right font-mono font-bold text-slate-800">
                        ₹{rowTotal.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index)}
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                        >
                          <Trash className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Bottom summaries fields split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="space-y-4">
              <div className="space-y-1 text-xs">
                <label className="font-bold text-slate-700">Logistics & Delivery Charges (INR)</label>
                <input 
                  type="number" 
                  min={0}
                  value={deliveryCharges}
                  onChange={(e) => setDeliveryCharges(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-200 focus:border-[#16A34A] focus:outline-none rounded-xl font-mono"
                />
              </div>

              <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100 cursor-pointer">
                <input 
                  type="checkbox" 
                  id="interstateCheck"
                  checked={isInterstate}
                  onChange={(e) => setIsInterstate(e.target.checked)}
                  className="accent-[#16A34A]"
                />
                <label htmlFor="interstateCheck" className="text-[10px] font-bold text-slate-600 select-none cursor-pointer">
                  Interstate/International Client (Charge IGST instead of CGST/SGST split)
                </label>
              </div>

              <div className="space-y-1 text-xs">
                <label className="font-bold text-slate-700">Internal Remarks / Terms Overwrites</label>
                <textarea 
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Special festive promo applied. Subject to Delhi jurisdiction."
                  className="w-full px-3 py-2 border border-slate-200 focus:border-[#16A34A] focus:outline-none rounded-xl"
                />
              </div>
            </div>

            {/* Live calculation summaries ledger */}
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-150 font-mono text-slate-500 space-y-2 text-xs">
              <p className="font-bold text-slate-800 text-[10px] uppercase font-sans tracking-wider border-b border-slate-200 pb-1.5 mb-2">Live GST Ledger Summary</p>
              
              <div className="flex justify-between">
                <span>Subtotal Particulars:</span>
                <span className="text-slate-800">₹{subtotal.toLocaleString()}</span>
              </div>
              
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Rebates & Discounts:</span>
                  <span>-₹{discountAmount.toLocaleString()}</span>
                </div>
              )}
              
              {!isInterstate && cgstAmount > 0 && (
                <>
                  <div className="flex justify-between text-slate-500">
                    <span>CGST (Central Tax):</span>
                    <span>₹{cgstAmount.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>SGST (State Tax):</span>
                    <span>₹{sgstAmount.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
                  </div>
                </>
              )}

              {isInterstate && igstAmount > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>IGST (Integrated Tax):</span>
                  <span>₹{igstAmount.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Delivery Logistics:</span>
                <span className="text-slate-800">₹{deliveryCharges.toLocaleString()}</span>
              </div>

              <div className="border-t border-slate-200 my-2 pt-2 flex justify-between font-bold text-slate-800 text-sm">
                <span>Grand Total:</span>
                <span>₹{totalAmount.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
              </div>
            </div>

          </div>

          {/* Modal Buttons Footer */}
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Discard Changes
            </button>
            <button
              type="submit"
              id="save-invoice-btn"
              className="px-5 py-2 bg-[#16A34A] hover:bg-[#15803d] text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm shadow-[#16A34A]/10 cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>Compile & Save Invoice</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
