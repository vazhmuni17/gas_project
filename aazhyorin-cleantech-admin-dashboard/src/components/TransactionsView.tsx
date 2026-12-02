import React, { useState, useEffect, useMemo } from 'react';
import { adminApi } from '../utils/api';
import { 
  IndianRupee, 
  TrendingUp, 
  Truck, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Search, 
  Filter, 
  Download, 
  RefreshCw, 
  CheckCircle2, 
  Wallet,
  ArrowRightLeft,
  Building2,
  Calendar,
  Layers
} from 'lucide-react';

export default function TransactionsView() {
  const [loading, setLoading] = useState(true);
  const [financialData, setFinancialData] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [periodFilter, setPeriodFilter] = useState('All');

  const fetchData = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const summary = await adminApi.getFinancialSummary();
      setFinancialData(summary);
      if (summary?.recentTransactions) {
        setTransactions(summary.recentTransactions);
      }
    } catch (err) {
      console.error('Error fetching financial data:', err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(true);
    const interval = setInterval(() => {
      fetchData(false);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Filtered transactions based on search term and type filter
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesSearch = 
        !searchTerm ||
        (t.transactionNumber && t.transactionNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (t.customerName && t.customerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (t.referenceId && t.referenceId.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (t.notes && t.notes.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesType = typeFilter === 'All' || t.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [transactions, searchTerm, typeFilter]);

  // Aggregate totals computed from live backend data
  const totalClientPlasticAmount = useMemo(() => {
    if (financialData?.totalRevenue !== undefined && Number(financialData.totalRevenue) > 0) {
      return Number(financialData.totalRevenue);
    }
    return transactions
      .filter(t => t.type === 'Booking Payment' || t.targetAccount === 'ACCOUNT_PLATFORM')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  }, [financialData, transactions]);

  const totalDeliveryPersonAmount = useMemo(() => {
    if (financialData?.totalPayouts !== undefined && Number(financialData.totalPayouts) > 0) {
      return Number(financialData.totalPayouts);
    }
    return transactions
      .filter(t => t.type === 'Pickup Payout' || t.targetAccount === 'ACCOUNT_PARTNER')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  }, [financialData, transactions]);

  const netMargin = useMemo(() => {
    if (financialData?.netPlatformEarnings !== undefined && Number(financialData.netPlatformEarnings) > 0) {
      return Number(financialData.netPlatformEarnings);
    }
    return totalClientPlasticAmount - totalDeliveryPersonAmount;
  }, [financialData, totalClientPlasticAmount, totalDeliveryPersonAmount]);

  const exportToCSV = () => {
    if (!filteredTransactions.length) return;
    const headers = ['Transaction No', 'Timestamp', 'Client Name', 'Type', 'Client Amount (INR)', 'Driver Payout (INR)', 'Source Account', 'Target Account', 'Method', 'Status'];
    const rows = filteredTransactions.map(t => [
      t.transactionNumber || '',
      t.timestamp || '',
      `"${t.customerName || ''}"`,
      t.type || '',
      t.type === 'Booking Payment' ? (t.amount || 0) : 0,
      t.type === 'Pickup Payout' ? (t.amount || 0) : 0,
      t.sourceAccount || '',
      t.targetAccount || '',
      t.method || '',
      t.status || ''
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `financial_transactions_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-2xl shadow-xl border border-slate-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
              <IndianRupee className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Financial Transactions Ledger</h1>
              <p className="text-sm text-slate-400 mt-1">
                Realtime breakdown of Client Plastic Receipts, Delivery Person Payouts, and Platform Margins
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchData()}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-xl border border-slate-700 transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-xl shadow-lg shadow-emerald-900/30 transition"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Client Plastic Amount */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Client Plastic Amount</p>
              <h3 className="text-2xl font-black text-slate-900 mt-2">
                ₹{totalClientPlasticAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </h3>
              <p className="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1">
                <ArrowDownLeft className="w-3.5 h-3.5" /> Total collection payment from clients
              </p>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <Wallet className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Inflow Source</span>
            <span className="font-semibold text-slate-700">Client Pickup Orders</span>
          </div>
        </div>

        {/* Card 2: Delivery Person Amount */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Delivery Person Amount</p>
              <h3 className="text-2xl font-black text-slate-900 mt-2">
                ₹{totalDeliveryPersonAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </h3>
              <p className="text-xs text-blue-600 font-medium mt-1 flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5" /> Total payouts to collection drivers
              </p>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Truck className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Payout Rate</span>
            <span className="font-semibold text-slate-700">70% Driver Share</span>
          </div>
        </div>

        {/* Card 3: Net Platform Profit Margin */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Net Platform Margin</p>
              <h3 className="text-2xl font-black text-emerald-700 mt-2">
                ₹{netMargin.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </h3>
              <p className="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> Net operational revenue
              </p>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Platform Fee</span>
            <span className="font-semibold text-slate-700">30% Net Margin</span>
          </div>
        </div>

        {/* Card 4: Total Transactions Count */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Transactions</p>
              <h3 className="text-2xl font-black text-slate-900 mt-2">
                {transactions.length}
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-1 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" /> Recorded ledger entries
              </p>
            </div>
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
              <ArrowRightLeft className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Database Status</span>
            <span className="font-semibold text-emerald-600 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Synchronized
            </span>
          </div>
        </div>
      </div>

      {/* Account Ledgers & Inter-Account Transfers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Account Balances Table */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-600" /> Account Balances Ledger
            </h2>
            <span className="text-xs text-slate-500">Live Balances</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="p-3 font-semibold">Account</th>
                  <th className="p-3 font-semibold text-right">Inflow (₹)</th>
                  <th className="p-3 font-semibold text-right">Outflow (₹)</th>
                  <th className="p-3 font-semibold text-right">Balance (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {financialData?.accountSummaries?.map((acc: any) => (
                  <tr key={acc.accountCode} className="hover:bg-slate-50/50">
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{acc.accountName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{acc.accountCode}</div>
                    </td>
                    <td className="p-3 text-right text-emerald-600 font-semibold">
                      ₹{Number(acc.totalInflow || 0).toFixed(2)}
                    </td>
                    <td className="p-3 text-right text-rose-600 font-semibold">
                      ₹{Number(acc.totalOutflow || 0).toFixed(2)}
                    </td>
                    <td className="p-3 text-right">
                      <span className={`px-2 py-1 rounded-md font-bold ${
                        Number(acc.currentBalance || 0) >= 0 
                          ? 'bg-emerald-50 text-emerald-700' 
                          : 'bg-rose-50 text-rose-700'
                      }`}>
                        ₹{Number(acc.currentBalance || 0).toFixed(2)}
                      </span>
                    </td>
                  </tr>
                )) || (
                  <tr>
                    <td colSpan={4} className="p-4 text-center text-slate-400">
                      Loading account ledgers...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Inter-Account Transfers & Crossovers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ArrowRightLeft className="w-5 h-5 text-indigo-600" /> Account Transfers & Crossovers
            </h2>
            <span className="text-xs text-slate-500">Interaction Amounts</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="p-3 font-semibold">Transfer Route</th>
                  <th className="p-3 font-semibold">Transfer Type</th>
                  <th className="p-3 font-semibold text-right">Total Amount (₹)</th>
                  <th className="p-3 font-semibold text-center">Txn Count</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {financialData?.crossoverTransfers?.map((c: any, index: number) => (
                  <tr key={index} className="hover:bg-slate-50/50">
                    <td className="p-3">
                      <div className="flex items-center gap-1.5 font-bold text-slate-800">
                        <span className="text-slate-600">{c.sourceAccount?.replace('ACCOUNT_', '')}</span>
                        <span className="text-slate-400">➔</span>
                        <span className="text-emerald-600">{c.targetAccount?.replace('ACCOUNT_', '')}</span>
                      </div>
                    </td>
                    <td className="p-3 text-slate-600">{c.transferType}</td>
                    <td className="p-3 text-right font-bold text-slate-900">
                      ₹{Number(c.totalAmount || 0).toFixed(2)}
                    </td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full text-[10px] font-bold">
                        {c.transactionCount}
                      </span>
                    </td>
                  </tr>
                )) || (
                  <tr>
                    <td colSpan={4} className="p-4 text-center text-slate-400">
                      No crossover transfers recorded.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search by client, driver, Txn No..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="All">All Transaction Types</option>
              <option value="Booking Payment">Booking Payment (Client)</option>
              <option value="Pickup Payout">Pickup Payout (Delivery Driver)</option>
              <option value="Commercial Recycling Sale">Commercial Recycling Sale</option>
            </select>
          </div>
        </div>
      </div>

      {/* Detailed Financial Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Live Transaction History</h2>
          <span className="text-xs text-slate-500 font-medium">
            Showing {filteredTransactions.length} of {transactions.length} records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3.5">Transaction ID</th>
                <th className="p-3.5">Date & Time</th>
                <th className="p-3.5">Party / Name</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5 text-right">Client Amount (₹)</th>
                <th className="p-3.5 text-right">Delivery Person Amount (₹)</th>
                <th className="p-3.5">Route</th>
                <th className="p-3.5">Method</th>
                <th className="p-3.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((t) => {
                  const isClientPayment = t.type === 'Booking Payment';
                  const isDriverPayout = t.type === 'Pickup Payout';

                  return (
                    <tr key={t.id || t.transactionNumber} className="hover:bg-slate-50/60 transition">
                      <td className="p-3.5 font-bold text-slate-900 font-mono">
                        {t.transactionNumber}
                      </td>
                      <td className="p-3.5 text-slate-500 whitespace-nowrap">
                        {t.timestamp ? new Date(t.timestamp).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : 'N/A'}
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-900">{t.customerName || 'N/A'}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{t.customerId || ''}</div>
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          isClientPayment 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : isDriverPayout 
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-purple-50 text-purple-700 border border-purple-200'
                        }`}>
                          {t.type}
                        </span>
                      </td>
                      <td className="p-3.5 text-right font-bold text-emerald-600">
                        {isClientPayment ? `₹${Number(t.amount || 0).toFixed(2)}` : '—'}
                      </td>
                      <td className="p-3.5 text-right font-bold text-blue-600">
                        {isDriverPayout ? `₹${Number(t.amount || 0).toFixed(2)}` : '—'}
                      </td>
                      <td className="p-3.5 text-[11px] font-mono">
                        <span className="text-slate-600">{t.sourceAccount?.replace('ACCOUNT_', '')}</span>
                        <span className="text-slate-400 mx-1">➔</span>
                        <span className="text-emerald-600">{t.targetAccount?.replace('ACCOUNT_', '')}</span>
                      </td>
                      <td className="p-3.5 text-slate-600">
                        {t.method}
                      </td>
                      <td className="p-3.5 text-center">
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold">
                          {t.status || 'COMPLETED'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400">
                    No transactions found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
