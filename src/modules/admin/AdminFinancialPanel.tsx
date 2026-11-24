import React, { useEffect, useMemo, useState } from 'react';
import {
  BillingCycle,
  Company,
  ContractRecord,
  ContractStatus,
  InvoiceRecord,
  InvoiceStatus,
  PaymentMethod,
} from '../../types/auth';
import {
  computeFinancialSummary,
  createInvoiceFromContract,
  deleteContract,
  deleteInvoice,
  FINANCIAL_EVENT,
  getContracts,
  getInvoices,
  saveContract,
  saveInvoice,
  updateContractStatus,
  updateInvoiceStatus,
} from '../auth/financialStore';
import { FONT, SANS } from '../../data/discData';
import {
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  FileSpreadsheet,
  FileText,
  Plus,
  Receipt,
  Search,
  Trash2,
  TrendingUp,
  User,
  Wallet,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface AdminFinancialPanelProps {
  companies: Company[];
}

const formatBRL = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

export const AdminFinancialPanel: React.FC<AdminFinancialPanelProps> = ({ companies }) => {
  const [subTab, setSubTab] = useState<'overview' | 'invoices' | 'contracts' | 'clients'>('overview');
  const [contracts, setContracts] = useState<ContractRecord[]>(() => getContracts());
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(() => getInvoices());
  const [feedback, setFeedback] = useState<string | null>(null);

  // Filtros Faturas
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<'all' | InvoiceStatus>('all');
  const [invoiceTypeFilter, setInvoiceTypeFilter] = useState<'all' | 'empresa' | 'pessoal'>('all');
  const [invoiceSearch, setInvoiceSearch] = useState('');

  // Filtros Contratos
  const [contractStatusFilter, setContractStatusFilter] = useState<'all' | ContractStatus>('all');
  const [contractSearch, setContractSearch] = useState('');

  // Modal Novo/Editar Contrato
  const [showContractModal, setShowContractModal] = useState(false);
  const [editingContract, setEditingContract] = useState<ContractRecord | null>(null);
  const [ctClientType, setCtClientType] = useState<'empresa' | 'pessoal'>('empresa');
  const [ctClientId, setCtClientId] = useState(companies[0]?.id || '');
  const [ctClientName, setCtClientName] = useState('');
  const [ctClientEmail, setCtClientEmail] = useState('');
  const [ctPlanName, setCtPlanName] = useState('');
  const [ctValue, setCtValue] = useState('2490');
  const [ctCycle, setCtCycle] = useState<BillingCycle>('mensal');
  const [ctStartDate, setCtStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [ctEndDate, setCtEndDate] = useState('2027-11-17');
  const [ctDueDay, setCtDueDay] = useState('10');
  const [ctStatus, setCtStatus] = useState<ContractStatus>('ativo');
  const [ctAutoRenew, setCtAutoRenew] = useState(true);
  const [ctNotes, setCtNotes] = useState('');

  // Modal Nova Fatura
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invClientType, setInvClientType] = useState<'empresa' | 'pessoal'>('empresa');
  const [invClientId, setInvClientId] = useState(companies[0]?.id || '');
  const [invClientName, setInvClientName] = useState('');
  const [invClientEmail, setInvClientEmail] = useState('');
  const [invDescription, setInvDescription] = useState('');
  const [invAmount, setInvAmount] = useState('1990');
  const [invDueDate, setInvDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [invMethod, setInvMethod] = useState<PaymentMethod>('PIX');
  const [invStatus, setInvStatus] = useState<InvoiceStatus>('pendente');

  useEffect(() => {
    const sync = () => {
      setContracts(getContracts());
      setInvoices(getInvoices());
    };
    window.addEventListener(FINANCIAL_EVENT, sync);
    return () => window.removeEventListener(FINANCIAL_EVENT, sync);
  }, []);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const summary = useMemo(
    () => computeFinancialSummary(contracts, invoices),
    [contracts, invoices]
  );

  const overdueInvoices = useMemo(
    () =>
      invoices
        .filter((i) => i.status === 'em_debito')
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [invoices]
  );

  const filteredInvoices = useMemo(() => {
    const q = invoiceSearch.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (invoiceStatusFilter !== 'all' && inv.status !== invoiceStatusFilter) return false;
      if (invoiceTypeFilter !== 'all' && inv.clientType !== invoiceTypeFilter) return false;
      if (!q) return true;
      return (
        inv.clientName.toLowerCase().includes(q) ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.description.toLowerCase().includes(q)
      );
    });
  }, [invoices, invoiceStatusFilter, invoiceTypeFilter, invoiceSearch]);

  const filteredContracts = useMemo(() => {
    const q = contractSearch.trim().toLowerCase();
    return contracts.filter((c) => {
      if (contractStatusFilter !== 'all' && c.status !== contractStatusFilter) return false;
      if (!q) return true;
      return (
        c.clientName.toLowerCase().includes(q) ||
        c.contractNumber.toLowerCase().includes(q) ||
        c.planOrPackageName.toLowerCase().includes(q)
      );
    });
  }, [contracts, contractStatusFilter, contractSearch]);

  const clientPositions = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        clientName: string;
        clientType: 'empresa' | 'pessoal';
        clientEmail?: string;
        paid: number;
        overdue: number;
        pending: number;
        contractsCount: number;
      }
    >();

    invoices.forEach((inv) => {
      const key = `${inv.clientType}:${inv.clientName.toLowerCase()}`;
      const existing = map.get(key) || {
        key,
        clientName: inv.clientName,
        clientType: inv.clientType,
        clientEmail: inv.clientEmail,
        paid: 0,
        overdue: 0,
        pending: 0,
        contractsCount: 0,
      };
      if (inv.status === 'pago') existing.paid += inv.amount;
      else if (inv.status === 'em_debito') existing.overdue += inv.amount;
      else if (inv.status === 'pendente') existing.pending += inv.amount;
      map.set(key, existing);
    });

    contracts.forEach((c) => {
      const key = `${c.clientType}:${c.clientName.toLowerCase()}`;
      const existing = map.get(key) || {
        key,
        clientName: c.clientName,
        clientType: c.clientType,
        clientEmail: c.clientEmail,
        paid: 0,
        overdue: 0,
        pending: 0,
        contractsCount: 0,
      };
      existing.contractsCount += 1;
      map.set(key, existing);
    });

    return Array.from(map.values()).sort((a, b) => b.overdue - a.overdue || b.paid - a.paid);
  }, [contracts, invoices]);

  const openNewContractModal = (existing?: ContractRecord) => {
    if (existing) {
      setEditingContract(existing);
      setCtClientType(existing.clientType);
      setCtClientId(existing.clientId);
      setCtClientName(existing.clientName);
      setCtClientEmail(existing.clientEmail || '');
      setCtPlanName(existing.planOrPackageName);
      setCtValue(String(existing.value));
      setCtCycle(existing.billingCycle);
      setCtStartDate(existing.startDate);
      setCtEndDate(existing.endDate);
      setCtDueDay(String(existing.dueDay));
      setCtStatus(existing.status);
      setCtAutoRenew(existing.autoRenew);
      setCtNotes(existing.notes || '');
    } else {
      setEditingContract(null);
      setCtClientType('empresa');
      const firstComp = companies[0];
      setCtClientId(firstComp?.id || '');
      setCtClientName(firstComp?.name || '');
      setCtClientEmail('');
      setCtPlanName('Plano Corporativo DISC + SCARF');
      setCtValue('2490');
      setCtCycle('mensal');
      setCtStartDate(new Date().toISOString().slice(0, 10));
      setCtEndDate('2027-11-17');
      setCtDueDay('10');
      setCtStatus('ativo');
      setCtAutoRenew(true);
      setCtNotes('');
    }
    setShowContractModal(true);
  };

  const handleSaveContractForm = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedCompany =
      ctClientType === 'empresa'
        ? companies.find((c) => c.id === ctClientId)
        : undefined;
    const resolvedName = selectedCompany?.name || ctClientName.trim();
    if (!resolvedName || !ctPlanName.trim()) return;

    const nextNum = contracts.length + 1;
    const record: ContractRecord = {
      id: editingContract?.id || `ct_${Date.now()}`,
      contractNumber:
        editingContract?.contractNumber ||
        `CT-2026-${String(nextNum).padStart(3, '0')}`,
      clientType: ctClientType,
      clientId: selectedCompany?.id || ctClientId || `lead_${Date.now()}`,
      clientName: resolvedName,
      clientEmail: ctClientEmail.trim() || undefined,
      planOrPackageName: ctPlanName.trim(),
      value: Math.max(0, Number(ctValue) || 0),
      billingCycle: ctCycle,
      startDate: ctStartDate,
      endDate: ctEndDate,
      dueDay: Math.min(28, Math.max(1, Number(ctDueDay) || 10)),
      status: ctStatus,
      autoRenew: ctAutoRenew,
      notes: ctNotes.trim() || undefined,
    };

    const updated = saveContract(record);
    setContracts(updated);
    setShowContractModal(false);
    showToast(
      editingContract
        ? `Contrato ${record.contractNumber} atualizado.`
        : `Contrato ${record.contractNumber} cadastrado.`
    );
  };

  const handleCreateInvoiceForm = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedCompany =
      invClientType === 'empresa'
        ? companies.find((c) => c.id === invClientId)
        : undefined;
    const resolvedName = selectedCompany?.name || invClientName.trim();
    if (!resolvedName || !invDescription.trim()) return;

    const record: InvoiceRecord = {
      id: `inv_${Date.now()}`,
      invoiceNumber: `FAT-2026-${110 + invoices.length + 1}`,
      clientType: invClientType,
      clientId: selectedCompany?.id || invClientId || `lead_${Date.now()}`,
      clientName: resolvedName,
      clientEmail: invClientEmail.trim() || undefined,
      description: invDescription.trim(),
      amount: Math.max(0, Number(invAmount) || 0),
      dueDate: invDueDate,
      paidAt: invStatus === 'pago' ? new Date().toISOString() : undefined,
      paymentMethod: invMethod,
      status: invStatus,
    };

    const updated = saveInvoice(record);
    setInvoices(updated);
    setShowInvoiceModal(false);
    showToast(`Fatura ${record.invoiceNumber} registrada.`);
  };

  const handleExportCsv = () => {
    const headers = ['Fatura', 'Cliente', 'Tipo', 'Descrição', 'Valor (R$)', 'Vencimento', 'Forma Pagto', 'Status'];
    const rows = filteredInvoices.map((i) => [
      i.invoiceNumber,
      `"${i.clientName.replace(/"/g, '""')}"`,
      i.clientType,
      `"${i.description.replace(/"/g, '""')}"`,
      i.amount.toFixed(2),
      i.dueDate,
      i.paymentMethod,
      i.status,
    ]);
    const csv = [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financeiro-comet-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderStatusLabel = (status: InvoiceStatus) => {
    if (status === 'pago') {
      return (
        <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Pago</span>
        </span>
      );
    }
    if (status === 'em_debito') {
      return (
        <span className="inline-flex items-center gap-1.5 font-bold text-rose-600 dark:text-rose-400">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Em Débito</span>
        </span>
      );
    }
    if (status === 'pendente') {
      return (
        <span className="inline-flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400">
          <Clock className="w-3.5 h-3.5" />
          <span>Pendente</span>
        </span>
      );
    }
    return <span className="text-slate-400 font-semibold">Cancelado</span>;
  };

  const PIE_COLORS = ['#0f766e', '#4f46e5'];

  return (
    <div style={{ fontFamily: SANS }} className="space-y-6">
      {feedback && (
        <div className="px-4 py-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Barra de Sub-navegação Financeira */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl w-fit overflow-x-auto max-w-full">
          {(
            [
              { id: 'overview', label: 'Indicadores (Dashboard)', icon: <BarChart3 className="w-3.5 h-3.5" /> },
              { id: 'invoices', label: 'Pagos & Em Débito', icon: <Receipt className="w-3.5 h-3.5" /> },
              { id: 'contracts', label: 'Gestão de Contratos', icon: <FileText className="w-3.5 h-3.5" /> },
              { id: 'clients', label: 'Posição por Cliente', icon: <Wallet className="w-3.5 h-3.5" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subTab === t.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowInvoiceModal(true)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nova Fatura</span>
          </button>
          <button
            type="button"
            onClick={() => openNewContractModal()}
            className="px-4 py-2 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Novo Contrato</span>
          </button>
        </div>
      </div>

      {/* KPIs Executivos Sempre Visíveis */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
            <span>Receita Recebida (Pagos)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            {formatBRL(summary.totalPaid)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
            Ticket médio: {formatBRL(summary.avgTicket)}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
            <span>Total em Débito</span>
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-rose-600 dark:text-rose-400">
            {formatBRL(summary.totalOverdue)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
            {summary.overdueClientsCount} cliente(s) · Taxa: {summary.defaultRatePercent}%
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
            <span>MRR (Recorrência Mensal)</span>
            <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            {formatBRL(summary.activeMrr)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
            A receber (pendente): {formatBRL(summary.totalPending)}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
            <span>Contratos Ativos</span>
            <FileSpreadsheet className="w-4 h-4 text-[#F26522]" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
            {summary.activeContractsCount}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
            De {contracts.length} contratos cadastrados
          </div>
        </div>
      </div>

      {/* ABA 1: DASHBOARD DE INDICADORES */}
      {subTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Gráfico de Barras Mensal */}
            <div className="xl:col-span-2 min-w-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h3 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white">
                    Fluxo Financeiro Mensal
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Comparativo entre receita liquidada, valores pendentes e inadimplência
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">Recebido</span>
                  <span className="font-semibold text-amber-600 dark:text-amber-400">Pendente</span>
                  <span className="font-semibold text-rose-600 dark:text-rose-400">Em Débito</span>
                </div>
              </div>

              <div className="h-72 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={summary.monthlySeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
                    <Tooltip
                      formatter={(val: any) => formatBRL(Number(val) || 0)}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="recebido" name="Recebido" fill="#16A34A" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="pendente" name="Pendente" fill="#D97706" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="emDebito" name="Em Débito" fill="#DC2626" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Composição de Receita B2B vs B2C */}
            <div className="min-w-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4">
              <div>
                <h3 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white">
                  Origem da Receita Paga
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Planos Corporativos vs Pacotes Individuais
                </p>
              </div>

              <div className="h-52 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={summary.originBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {summary.originBreakdown.map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val: any) => formatBRL(Number(val) || 0)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
                {summary.originBreakdown.map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-sm inline-block"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      <span>{item.name}</span>
                    </span>
                    <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                      {formatBRL(item.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Painel Rápido: Clientes em Débito */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h3 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white">
                  Cobranças em Débito (Ação Imediata)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Faturas vencidas pendentes de regularização financeira
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInvoiceStatusFilter('em_debito');
                  setSubTab('invoices');
                }}
                className="text-xs font-bold text-[#F26522] hover:underline cursor-pointer"
              >
                Ver todas as faturas
              </button>
            </div>

            {overdueInvoices.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                Nenhuma fatura em débito no momento. Todas as contas estão adimplentes.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {overdueInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                          {inv.invoiceNumber}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {inv.clientName}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {inv.description} · Vencimento:{' '}
                        <span className="font-mono tabular-nums">{inv.dueDate}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-extrabold text-sm tabular-nums text-rose-600 dark:text-rose-400">
                        {formatBRL(inv.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = updateInvoiceStatus(inv.id, 'pago');
                          setInvoices(updated);
                          showToast(`Pagamento da fatura ${inv.invoiceNumber} confirmado.`);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer whitespace-nowrap"
                      >
                        Dar Baixa (Pago)
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ABA 2: PAGOS & EM DÉBITO */}
      {subTab === 'invoices' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit overflow-x-auto max-w-full">
              {(
                [
                  { id: 'all', label: 'Todas' },
                  { id: 'pago', label: 'Pagos' },
                  { id: 'em_debito', label: 'Em Débito' },
                  { id: 'pendente', label: 'Pendentes' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setInvoiceStatusFilter(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                    invoiceStatusFilter === s.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 flex-1 lg:justify-end">
              <div className="relative flex-1 sm:flex-initial sm:w-64 min-w-[180px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={invoiceSearch}
                  onChange={(e) => setInvoiceSearch(e.target.value)}
                  placeholder="Buscar cliente, fatura..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <select
                value={invoiceTypeFilter}
                onChange={(e) => setInvoiceTypeFilter(e.target.value as 'all' | 'empresa' | 'pessoal')}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <option value="all">Empresa &amp; Pessoal</option>
                <option value="empresa">Somente Empresas</option>
                <option value="pessoal">Somente Pessoal</option>
              </select>

              <button
                type="button"
                onClick={handleExportCsv}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold">
                <tr>
                  <th className="py-3 px-5">Fatura</th>
                  <th className="py-3 px-4">Cliente / Origem</th>
                  <th className="py-3 px-4">Descrição</th>
                  <th className="py-3 px-4">Vencimento</th>
                  <th className="py-3 px-4 text-right">Valor</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">{inv.clientName}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {inv.clientType === 'empresa' ? 'Empresa' : 'Pessoal'} · {inv.paymentMethod}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                      {inv.description}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {inv.dueDate}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-extrabold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                      {formatBRL(inv.amount)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">{renderStatusLabel(inv.status)}</td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        {inv.status !== 'pago' && (
                          <button
                            type="button"
                            onClick={() => {
                              setInvoices(updateInvoiceStatus(inv.id, 'pago'));
                              showToast(`Fatura ${inv.invoiceNumber} marcada como Paga.`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold whitespace-nowrap cursor-pointer"
                          >
                            Confirmar Pagto
                          </button>
                        )}
                        {inv.status !== 'em_debito' && (
                          <button
                            type="button"
                            onClick={() => {
                              setInvoices(updateInvoiceStatus(inv.id, 'em_debito'));
                              showToast(`Fatura ${inv.invoiceNumber} movida para Em Débito.`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 font-semibold whitespace-nowrap cursor-pointer"
                          >
                            Em Débito
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setInvoices(deleteInvoice(inv.id));
                            showToast(`Fatura ${inv.invoiceNumber} excluída.`);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Excluir fatura"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredInvoices.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-500 dark:text-slate-400">
                      Nenhuma fatura corresponde aos filtros selecionados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ABA 3: GESTÃO DE CONTRATOS */}
      {subTab === 'contracts' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit overflow-x-auto max-w-full">
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'ativo', label: 'Ativos' },
                  { id: 'renovacao', label: 'Em Renovação' },
                  { id: 'suspenso', label: 'Suspensos' },
                  { id: 'encerrado', label: 'Encerrados' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setContractStatusFilter(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                    contractStatusFilter === s.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="relative sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={contractSearch}
                onChange={(e) => setContractSearch(e.target.value)}
                placeholder="Buscar contrato ou cliente..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold">
                <tr>
                  <th className="py-3 px-5">Contrato</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Plano / Pacote</th>
                  <th className="py-3 px-4">Vigência</th>
                  <th className="py-3 px-4 text-right">Valor</th>
                  <th className="py-3 px-4">Situação</th>
                  <th className="py-3 px-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredContracts.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {c.contractNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">{c.clientName}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {c.clientType === 'empresa' ? 'Corporativo' : 'Pessoal'} · Dia {c.dueDay}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 max-w-xs truncate">
                      {c.planOrPackageName}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {c.startDate} → {c.endDate}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-extrabold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                      {formatBRL(c.value)} / {c.billingCycle}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <select
                        value={c.status}
                        onChange={(e) => {
                          setContracts(updateContractStatus(c.id, e.target.value as ContractStatus));
                          showToast(`Status do contrato ${c.contractNumber} atualizado.`);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold cursor-pointer"
                      >
                        <option value="ativo">Ativo</option>
                        <option value="renovacao">Em Renovação</option>
                        <option value="suspenso">Suspenso</option>
                        <option value="encerrado">Encerrado</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setInvoices(createInvoiceFromContract(c));
                            showToast(`Nova fatura gerada para ${c.contractNumber}.`);
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold whitespace-nowrap cursor-pointer"
                        >
                          Gerar Fatura
                        </button>
                        <button
                          type="button"
                          onClick={() => openNewContractModal(c)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setContracts(deleteContract(c.id));
                            showToast(`Contrato ${c.contractNumber} removido.`);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ABA 4: POSIÇÃO POR CLIENTE */}
      {subTab === 'clients' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold">
                <tr>
                  <th className="py-3 px-5">Cliente</th>
                  <th className="py-3 px-4">Modalidade</th>
                  <th className="py-3 px-4 text-right">Contratos</th>
                  <th className="py-3 px-4 text-right">Total Pago</th>
                  <th className="py-3 px-4 text-right">Em Aberto</th>
                  <th className="py-3 px-4 text-right">Em Débito</th>
                  <th className="py-3 px-5">Situação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {clientPositions.map((cl) => (
                  <tr key={cl.key} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-900 dark:text-white">{cl.clientName}</div>
                      {cl.clientEmail && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{cl.clientEmail}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                        {cl.clientType === 'empresa' ? (
                          <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <User className="w-3.5 h-3.5 text-indigo-600" />
                        )}
                        <span>{cl.clientType === 'empresa' ? 'Empresa' : 'Pessoal'}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold">
                      {cl.contractsCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                      {formatBRL(cl.paid)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-amber-600 dark:text-amber-400">
                      {formatBRL(cl.pending)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-extrabold text-rose-600 dark:text-rose-400">
                      {formatBRL(cl.overdue)}
                    </td>
                    <td className="py-3.5 px-5 font-bold">
                      {cl.overdue > 0 ? (
                        <span className="text-rose-600 dark:text-rose-400">Inadimplente</span>
                      ) : cl.pending > 0 ? (
                        <span className="text-amber-600 dark:text-amber-400">Fatura Aberta</span>
                      ) : (
                        <span className="text-emerald-700 dark:text-emerald-400">Adimplente</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL CONTRATO */}
      {showContractModal && (
        <div className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 style={{ fontFamily: FONT }} className="text-xl font-bold">
                {editingContract ? `Editar Contrato ${editingContract.contractNumber}` : 'Novo Contrato'}
              </h3>
              <button
                type="button"
                onClick={() => setShowContractModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveContractForm} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Tipo de Cliente
                  </label>
                  <select
                    value={ctClientType}
                    onChange={(e) => setCtClientType(e.target.value as 'empresa' | 'pessoal')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  >
                    <option value="empresa">Empresa (B2B)</option>
                    <option value="pessoal">Pessoal / Lead (B2C)</option>
                  </select>
                </div>

                {ctClientType === 'empresa' ? (
                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Empresa
                    </label>
                    <select
                      value={ctClientId}
                      onChange={(e) => setCtClientId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      {companies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Nome do Cliente *
                    </label>
                    <input
                      type="text"
                      required
                      value={ctClientName}
                      onChange={(e) => setCtClientName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Plano ou Pacote Contratado *
                </label>
                <input
                  type="text"
                  required
                  value={ctPlanName}
                  onChange={(e) => setCtPlanName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Valor (R$)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={ctValue}
                    onChange={(e) => setCtValue(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Ciclo
                  </label>
                  <select
                    value={ctCycle}
                    onChange={(e) => setCtCycle(e.target.value as BillingCycle)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  >
                    <option value="mensal">Mensal</option>
                    <option value="anual">Anual</option>
                    <option value="avulso">Avulso</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Dia Venc.
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="28"
                    value={ctDueDay}
                    onChange={(e) => setCtDueDay(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Início
                  </label>
                  <input
                    type="date"
                    value={ctStartDate}
                    onChange={(e) => setCtStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Término
                  </label>
                  <input
                    type="date"
                    value={ctEndDate}
                    onChange={(e) => setCtEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={ctAutoRenew}
                  onChange={(e) => setCtAutoRenew(e.target.checked)}
                  className="accent-[#F26522]"
                />
                <span className="font-semibold">Renovação automática ao final da vigência</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowContractModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white font-bold cursor-pointer"
                >
                  Salvar Contrato
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL NOVA FATURA */}
      {showInvoiceModal && (
        <div className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 style={{ fontFamily: FONT }} className="text-xl font-bold">
                Registrar Nova Fatura
              </h3>
              <button
                type="button"
                onClick={() => setShowInvoiceModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoiceForm} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Modalidade
                  </label>
                  <select
                    value={invClientType}
                    onChange={(e) => setInvClientType(e.target.value as 'empresa' | 'pessoal')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  >
                    <option value="empresa">Empresa</option>
                    <option value="pessoal">Pessoal / Lead</option>
                  </select>
                </div>

                {invClientType === 'empresa' ? (
                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Empresa
                    </label>
                    <select
                      value={invClientId}
                      onChange={(e) => setInvClientId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      {companies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Nome *
                    </label>
                    <input
                      type="text"
                      required
                      value={invClientName}
                      onChange={(e) => setInvClientName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Descrição da Cobrança *
                </label>
                <input
                  type="text"
                  required
                  value={invDescription}
                  onChange={(e) => setInvDescription(e.target.value)}
                  placeholder="Ex: Mensalidade Plano Liderança"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Valor (R$)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={invAmount}
                    onChange={(e) => setInvAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Vencimento
                  </label>
                  <input
                    type="date"
                    required
                    value={invDueDate}
                    onChange={(e) => setInvDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Forma Pagto
                  </label>
                  <select
                    value={invMethod}
                    onChange={(e) => setInvMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  >
                    <option value="PIX">PIX</option>
                    <option value="Boleto">Boleto</option>
                    <option value="Cartão">Cartão</option>
                    <option value="Transferência">Transferência</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Status Inicial
                  </label>
                  <select
                    value={invStatus}
                    onChange={(e) => setInvStatus(e.target.value as InvoiceStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  >
                    <option value="pendente">Pendente</option>
                    <option value="pago">Pago</option>
                    <option value="em_debito">Em Débito</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowInvoiceModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold cursor-pointer"
                >
                  Lançar Fatura
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
