import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/layout/Header';
import { useFees, useUpdateFee, useAddFee, useDeleteFee } from '@/hooks/useFees';
import { useStudents } from '@/hooks/useStudents';
import { useCan } from '@/hooks/usePermissions';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Search, Plus, Edit2, Trash2, CheckCircle2, XCircle, Clock, DollarSign, TrendingUp, AlertTriangle, ChevronLeft, ChevronRight, CalendarDays, BarChart3, Eye, TableIcon, Receipt } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line } from 'recharts';
import { toast } from 'sonner';

const STATUS_COLORS = {
  paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
  unpaid: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400',
  partial: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
};
const PIE_COLORS = ['hsl(152, 70%, 45%)', 'hsl(0, 70%, 55%)', 'hsl(38, 90%, 55%)'];

const formatMonth = (m: string) => {
  const [y, mo] = m.split('-');
  const date = new Date(Number(y), Number(mo) - 1);
  return date.toLocaleString('default', { month: 'long', year: 'numeric' });
};

const Fees = () => {
  const { data: fees = [], isLoading: feesLoading } = useFees();
  const { data: students = [] } = useStudents();
  const updateMutation = useUpdateFee();
  const addMutation = useAddFee();
  const deleteMutation = useDeleteFee();
  const can = useCan();
  const canWrite = can('fees', 'write');
  const canUpdate = can('fees', 'update');
  const canDelete = can('fees', 'delete');

  const [search, setSearch] = useState('');
  const [filterMonth, setFilterMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFee, setEditingFee] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'current' | 'all' | 'student' | 'master'>('current');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');

  // Voucher dialog (when marking unpaid → paid)
  const [voucherOpen, setVoucherOpen] = useState(false);
  const [voucherFee, setVoucherFee] = useState<any>(null);
  const [voucherNo, setVoucherNo] = useState('');
  const [voucherPaidAmount, setVoucherPaidAmount] = useState('');

  const [formStudentId, setFormStudentId] = useState('');
  const [formMonth, setFormMonth] = useState(filterMonth);
  const [formAmount, setFormAmount] = useState('');
  const [formPaid, setFormPaid] = useState('0');
  const [formNote, setFormNote] = useState('');
  const [formVoucher, setFormVoucher] = useState('');

  const changeMonth = (dir: number) => {
    const [y, m] = filterMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + dir);
    setFilterMonth(d.toISOString().slice(0, 7));
  };

  const monthFees = fees.filter(f => f.month === filterMonth);
  const filtered = monthFees
    .filter(f => filterStatus === 'all' || f.status === filterStatus)
    .filter(f => {
      const student = (f as any).students;
      const name = student?.name?.toLowerCase() || '';
      const rollNo = student?.roll_no?.toLowerCase() || '';
      return name.includes(search.toLowerCase()) || rollNo.includes(search.toLowerCase());
    });

  const totalExpected = monthFees.reduce((s, f) => s + f.fee_amount, 0);
  const totalCollected = monthFees.reduce((s, f) => s + f.paid_amount, 0);
  const totalOutstanding = totalExpected - totalCollected;
  const paidCount = monthFees.filter(f => f.status === 'paid').length;
  const unpaidCount = monthFees.filter(f => f.status === 'unpaid').length;
  const partialCount = monthFees.filter(f => f.status === 'partial').length;
  const collectionRate = totalExpected > 0 ? Math.round((totalCollected / totalExpected) * 100) : 0;

  const allTimeCollected = fees.reduce((s, f) => s + f.paid_amount, 0);
  const allTimeExpected = fees.reduce((s, f) => s + f.fee_amount, 0);
  const totalRegistrationFees = students.reduce((s, st) => s + st.registration_fee, 0);
  const grandTotalExpected = allTimeExpected + totalRegistrationFees;

  const pieData = [
    { name: 'Paid', value: paidCount },
    { name: 'Unpaid', value: unpaidCount },
    { name: 'Partial', value: partialCount },
  ].filter(d => d.value > 0);

  const deptMap: Record<string, { collected: number; expected: number }> = {};
  monthFees.forEach(f => {
    const dept = (f as any).students?.department || 'Unknown';
    if (!deptMap[dept]) deptMap[dept] = { collected: 0, expected: 0 };
    deptMap[dept].collected += f.paid_amount;
    deptMap[dept].expected += f.fee_amount;
  });
  const deptBarData = Object.entries(deptMap).map(([dept, v]) => ({ department: dept.length > 15 ? dept.slice(0, 15) + '.' : dept, collected: v.collected, expected: v.expected }));

  const trendData = useMemo(() => {
    const months: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i);
      months.push(d.toISOString().slice(0, 7));
    }
    return months.map(m => {
      const mf = fees.filter(f => f.month === m);
      return {
        month: new Date(Number(m.split('-')[0]), Number(m.split('-')[1]) - 1).toLocaleString('default', { month: 'short' }),
        collected: mf.reduce((s, f) => s + f.paid_amount, 0),
        expected: mf.reduce((s, f) => s + f.fee_amount, 0),
      };
    });
  }, [fees]);

  const studentFeeHistory = useMemo(() => {
    if (!selectedStudentId) return [];
    return fees.filter(f => f.student_id === selectedStudentId).sort((a, b) => b.month.localeCompare(a.month));
  }, [fees, selectedStudentId]);

  const selectedStudent = students.find(s => s.id === selectedStudentId);

  // Master table: all students × all months
  const masterTableData = useMemo(() => {
    const allMonths = [...new Set(fees.map(f => f.month))].sort().reverse();
    return { students, months: allMonths, fees };
  }, [students, fees]);

  const openAdd = () => {
    setEditingFee(null); setFormStudentId(''); setFormMonth(filterMonth);
    setFormAmount(''); setFormPaid('0'); setFormNote(''); setFormVoucher(''); setDialogOpen(true);
  };

  const openEdit = (f: any) => {
    setEditingFee(f); setFormStudentId(f.student_id); setFormMonth(f.month);
    setFormAmount(String(f.fee_amount)); setFormPaid(String(f.paid_amount));
    setFormNote(f.note || ''); setFormVoucher(f.voucher_no || ''); setDialogOpen(true);
  };

  const handleSave = async () => {
    const student = students.find(s => s.id === formStudentId);
    if (!student || !formAmount) { toast.error('Please fill all fields'); return; }
    const fee_amount = Number(formAmount);
    const paid_amount = Number(formPaid) || 0;
    const status = paid_amount >= fee_amount ? 'paid' : paid_amount > 0 ? 'partial' : 'unpaid';

    // Voucher number is REQUIRED whenever any payment is being recorded
    if (paid_amount > 0 && !formVoucher.trim()) {
      toast.error('Voucher / Receipt number is required when recording a payment');
      return;
    }

    try {
      if (editingFee) {
        await updateMutation.mutateAsync({ id: editingFee.id, fee_amount, paid_amount, status, note: formNote, voucher_no: formVoucher || null, paid_date: paid_amount > 0 ? new Date().toISOString().split('T')[0] : null } as any);
        toast.success('Fee record updated');
      } else {
        await addMutation.mutateAsync({ student_id: student.id, month: formMonth, fee_amount, paid_amount, status, note: formNote, voucher_no: formVoucher || null, paid_date: paid_amount > 0 ? new Date().toISOString().split('T')[0] : null } as any);
        toast.success('Fee record added');
      }
      setDialogOpen(false);
    } catch (err: any) { toast.error(err.message || 'Failed to save'); }
  };

  const handleDelete = async (id: string) => {
    try { await deleteMutation.mutateAsync(id); toast.success('Fee record deleted'); }
    catch { toast.error('Failed to delete'); }
  };

  // Quick "mark paid" → opens voucher dialog (voucher number is mandatory)
  const openMarkPaid = (f: any) => {
    setVoucherFee(f);
    setVoucherNo('');
    setVoucherPaidAmount(String(f.fee_amount - f.paid_amount));
    setVoucherOpen(true);
  };

  const submitMarkPaid = async () => {
    if (!voucherFee) return;
    if (!voucherNo.trim()) { toast.error('Voucher / Receipt number is required'); return; }
    const additional = Number(voucherPaidAmount) || 0;
    if (additional <= 0) { toast.error('Enter a valid paid amount'); return; }
    const newPaid = voucherFee.paid_amount + additional;
    const status = newPaid >= voucherFee.fee_amount ? 'paid' : 'partial';
    try {
      await updateMutation.mutateAsync({
        id: voucherFee.id,
        paid_amount: newPaid,
        status,
        voucher_no: voucherNo.trim(),
        paid_date: new Date().toISOString().split('T')[0],
      } as any);
      toast.success(`Payment recorded — Voucher #${voucherNo}`);
      setVoucherOpen(false);
    } catch { toast.error('Failed to record payment'); }
  };

  const statCards = [
    { title: 'Total Expected', value: `Rs ${totalExpected.toLocaleString()}`, icon: DollarSign, color: 'from-blue-500 to-cyan-500' },
    { title: 'Collected', value: `Rs ${totalCollected.toLocaleString()}`, icon: TrendingUp, color: 'from-emerald-500 to-green-500' },
    { title: 'Outstanding', value: `Rs ${totalOutstanding.toLocaleString()}`, icon: AlertTriangle, color: 'from-red-500 to-orange-500' },
    { title: 'Collection Rate', value: `${collectionRate}%`, icon: CheckCircle2, color: 'from-violet-500 to-purple-500' },
  ];

  if (feesLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;

  return (
    <div>
      <Header title="Fee Management" subtitle="Track, analyze & manage student fee payments" />

      {/* View Mode Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { key: 'current', label: 'Monthly View', icon: CalendarDays },
          { key: 'all', label: 'Overall Summary', icon: BarChart3 },
          { key: 'student', label: 'Student History', icon: Eye },
          { key: 'master', label: 'Master Table', icon: TableIcon },
        ].map(tab => (
          <motion.button key={tab.key} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={() => setViewMode(tab.key as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${viewMode === tab.key ? 'text-primary-foreground shadow-lg' : 'glass-card text-foreground hover:bg-muted/50'}`}
            style={viewMode === tab.key ? { background: 'var(--gradient-primary)' } : {}}>
            <tab.icon className="w-4 h-4" /> {tab.label}
          </motion.button>
        ))}
      </div>

      {/* CURRENT MONTH VIEW */}
      {viewMode === 'current' && (
        <>
          <div className="flex items-center justify-center gap-4 mb-6">
            <Button variant="outline" size="icon" onClick={() => changeMonth(-1)}><ChevronLeft className="w-4 h-4" /></Button>
            <h2 className="text-lg font-bold text-foreground min-w-[200px] text-center">{formatMonth(filterMonth)}</h2>
            <Button variant="outline" size="icon" onClick={() => changeMonth(1)}><ChevronRight className="w-4 h-4" /></Button>
          </div>

          {/* GRAND FINANCIAL SUMMARY */}
          <div className="glass-card p-5 mb-6 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-20 blur-3xl bg-gradient-to-br from-primary to-emerald-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">Complete Financial Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">This Month Collected</p>
                <p className="text-xl font-bold text-emerald-600">Rs {totalCollected.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">This Month Pending</p>
                <p className="text-xl font-bold text-red-600">Rs {totalOutstanding.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">Overall Collected (All Months)</p>
                <p className="text-xl font-bold text-emerald-600">Rs {allTimeCollected.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">Overall Pending</p>
                <p className="text-xl font-bold text-red-600">Rs {(allTimeExpected - allTimeCollected).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">Registration Fees Total</p>
                <p className="text-xl font-bold text-violet-600">Rs {totalRegistrationFees.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-border flex flex-wrap gap-6">
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">Grand Total Expected (Fees + Registration)</p>
                <p className="text-2xl font-bold text-foreground">Rs {grandTotalExpected.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">Grand Total Received</p>
                <p className="text-2xl font-bold text-primary">Rs {(allTimeCollected + totalRegistrationFees).toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statCards.map((card, i) => (
              <motion.div key={card.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} whileHover={{ y: -4 }}
                className="glass-card p-5 relative overflow-hidden">
                <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-20 blur-2xl bg-gradient-to-br ${card.color}`} />
                <div className="flex items-start justify-between relative z-10">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{card.title}</p>
                    <p className="text-2xl font-bold text-foreground mt-2">{card.value}</p>
                  </div>
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${card.color}`}>
                    <card.icon className="w-5 h-5 text-white" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="glass-card p-4 text-center border-l-4 border-emerald-500">
              <p className="text-2xl font-bold text-emerald-600">{paidCount}</p>
              <p className="text-xs text-muted-foreground font-medium">Paid</p>
            </div>
            <div className="glass-card p-4 text-center border-l-4 border-red-500">
              <p className="text-2xl font-bold text-red-600">{unpaidCount}</p>
              <p className="text-xs text-muted-foreground font-medium">Unpaid</p>
            </div>
            <div className="glass-card p-4 text-center border-l-4 border-amber-500">
              <p className="text-2xl font-bold text-amber-600">{partialCount}</p>
              <p className="text-xs text-muted-foreground font-medium">Partial</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
              <h3 className="text-sm font-semibold text-foreground mb-4">Fee Status Overview</h3>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart><Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie><Legend /><Tooltip /></PieChart>
                </ResponsiveContainer>
              ) : <div className="h-[250px] flex items-center justify-center text-muted-foreground">No data</div>}
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
              <h3 className="text-sm font-semibold text-foreground mb-4">Department-wise Collection</h3>
              {deptBarData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={deptBarData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="department" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }} />
                    <Bar dataKey="expected" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} name="Expected" />
                    <Bar dataKey="collected" fill="hsl(168, 80%, 48%)" radius={[4, 4, 0, 0]} name="Collected" />
                  </BarChart>
                </ResponsiveContainer>
              ) : <div className="h-[250px] flex items-center justify-center text-muted-foreground">No data</div>}
            </motion.div>
          </div>

          <div className="glass-card p-4 mb-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="unpaid">Unpaid</SelectItem>
                  <SelectItem value="partial">Partial</SelectItem>
                </SelectContent>
              </Select>
              {canWrite && (<Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openAdd} className="gap-2"><Plus className="w-4 h-4" /> Add Fee</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader><DialogTitle>{editingFee ? 'Edit Fee Record' : 'Add Fee Record'}</DialogTitle></DialogHeader>
                  <div className="space-y-4 pt-2">
                    <div>
                      <label className="text-sm font-medium text-foreground">Student</label>
                      <Select value={formStudentId} onValueChange={(v) => {
                        setFormStudentId(v);
                        const st = students.find(s => s.id === v);
                        if (st && !editingFee) setFormAmount(String(st.fee_per_month));
                      }} disabled={!!editingFee}>
                        <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                        <SelectContent>
                          {students.map(s => <SelectItem key={s.id} value={s.id}>{s.name} ({s.roll_no})</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground">Month</label>
                      <Input type="month" value={formMonth} onChange={e => setFormMonth(e.target.value)} disabled={!!editingFee} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><label className="text-sm font-medium text-foreground">Fee Amount</label>
                        <Input type="number" value={formAmount} onChange={e => setFormAmount(e.target.value)} /></div>
                      <div><label className="text-sm font-medium text-foreground">Paid Amount</label>
                        <Input type="number" value={formPaid} onChange={e => setFormPaid(e.target.value)} /></div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground flex items-center gap-1.5">
                        <Receipt className="w-3.5 h-3.5" /> Voucher / Receipt No {Number(formPaid) > 0 && <span className="text-destructive">*</span>}
                      </label>
                      <Input value={formVoucher} onChange={e => setFormVoucher(e.target.value)} placeholder="e.g. V-2026-0042" />
                      <p className="text-[10px] text-muted-foreground mt-1">Required when recording any payment.</p>
                    </div>
                    <div><label className="text-sm font-medium text-foreground">Note</label>
                      <Input value={formNote} onChange={e => setFormNote(e.target.value)} placeholder="Optional..." /></div>
                    <Button onClick={handleSave} className="w-full">{editingFee ? 'Update' : 'Add Record'}</Button>
                  </div>
                </DialogContent>
              </Dialog>)}
            </div>
          </div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Student</th>
                    <th className="text-left text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Roll No</th>
                    <th className="text-right text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Fee</th>
                    <th className="text-right text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Paid</th>
                    <th className="text-right text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Balance</th>
                    <th className="text-center text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Status</th>
                    <th className="text-center text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filtered.map((f, i) => {
                      const student = (f as any).students;
                      return (
                        <motion.tr key={f.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.03 }}
                          className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                          <td className="py-3 px-4 text-sm font-medium text-foreground">{student?.name || '—'}</td>
                          <td className="py-3 px-4 text-sm text-muted-foreground">{student?.roll_no || '—'}</td>
                          <td className="py-3 px-4 text-sm text-foreground text-right font-medium">Rs {f.fee_amount.toLocaleString()}</td>
                          <td className="py-3 px-4 text-sm text-foreground text-right font-medium">Rs {f.paid_amount.toLocaleString()}</td>
                          <td className="py-3 px-4 text-sm text-right font-bold" style={{ color: f.fee_amount - f.paid_amount > 0 ? 'hsl(0, 70%, 55%)' : 'hsl(152, 70%, 45%)' }}>
                            Rs {(f.fee_amount - f.paid_amount).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Badge variant="secondary" className={`${STATUS_COLORS[f.status as keyof typeof STATUS_COLORS]} border-0 text-xs font-semibold`}>
                              {f.status === 'paid' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                              {f.status === 'unpaid' && <XCircle className="w-3 h-3 mr-1" />}
                              {f.status === 'partial' && <Clock className="w-3 h-3 mr-1" />}
                              {f.status.charAt(0).toUpperCase() + f.status.slice(1)}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-center gap-1">
                              {f.status !== 'paid' && (
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-500/20" onClick={() => openMarkPaid(f)} title="Mark Paid">
                                  <CheckCircle2 className="w-4 h-4" />
                                </Button>
                              )}
                              {canUpdate && <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(f)}><Edit2 className="w-4 h-4" /></Button>}
                              {canDelete && <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(f.id)}><Trash2 className="w-4 h-4" /></Button>}
                              {f.voucher_no && <span className="ml-1 text-[10px] font-mono text-muted-foreground" title="Voucher">#{f.voucher_no}</span>}
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                  {filtered.length === 0 && <tr><td colSpan={7} className="py-12 text-center text-muted-foreground">No fee records for this month</td></tr>}
                </tbody>
              </table>
            </div>
          </motion.div>
        </>
      )}

      {/* ALL-TIME SUMMARY */}
      {viewMode === 'all' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { title: 'Total Students', value: students.length, icon: DollarSign, color: 'from-blue-500 to-cyan-500' },
              { title: 'All-Time Collected', value: `Rs ${allTimeCollected.toLocaleString()}`, icon: TrendingUp, color: 'from-emerald-500 to-green-500' },
              { title: 'Registration Fees', value: `Rs ${totalRegistrationFees.toLocaleString()}`, icon: CheckCircle2, color: 'from-violet-500 to-purple-500' },
              { title: 'Grand Total Expected', value: `Rs ${grandTotalExpected.toLocaleString()}`, icon: AlertTriangle, color: 'from-amber-500 to-orange-500' },
            ].map((card, i) => (
              <motion.div key={card.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} whileHover={{ y: -4 }}
                className="glass-card p-5 relative overflow-hidden">
                <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-20 blur-2xl bg-gradient-to-br ${card.color}`} />
                <div className="flex items-start justify-between relative z-10">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{card.title}</p>
                    <p className="text-2xl font-bold text-foreground mt-2">{card.value}</p>
                  </div>
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${card.color}`}><card.icon className="w-5 h-5 text-white" /></div>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 mb-8">
            <h3 className="text-sm font-semibold text-foreground mb-4">Collection Trend (Last 6 Months)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, color: 'hsl(var(--foreground))' }} />
                <Legend />
                <Line type="monotone" dataKey="expected" stroke="hsl(var(--muted-foreground))" strokeWidth={2} name="Expected" dot={{ r: 4 }} />
                <Line type="monotone" dataKey="collected" stroke="hsl(168, 80%, 48%)" strokeWidth={3} name="Collected" dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
            <div className="p-4 border-b border-border">
              <h3 className="text-sm font-semibold text-foreground">Complete Student Fee Summary</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Student</th>
                    <th className="text-right text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Fee/Month</th>
                    <th className="text-right text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Reg. Fee</th>
                    <th className="text-right text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Total Expected</th>
                    <th className="text-right text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Total Paid</th>
                    <th className="text-right text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((st, i) => {
                    const stFees = fees.filter(f => f.student_id === st.id);
                    const totalPaid = stFees.reduce((s, f) => s + f.paid_amount, 0);
                    const totalExp = (st.fee_per_month * st.course_duration_months) + st.registration_fee;
                    return (
                      <motion.tr key={st.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                        className="border-b border-border/50 hover:bg-muted/30">
                        <td className="py-3 px-4"><p className="text-sm font-medium text-foreground">{st.name}</p><p className="text-xs text-muted-foreground">{st.roll_no}</p></td>
                        <td className="py-3 px-4 text-sm text-right">Rs {st.fee_per_month.toLocaleString()}</td>
                        <td className="py-3 px-4 text-sm text-right text-muted-foreground">Rs {st.registration_fee.toLocaleString()}</td>
                        <td className="py-3 px-4 text-sm text-right font-bold">Rs {totalExp.toLocaleString()}</td>
                        <td className="py-3 px-4 text-sm text-right font-bold text-emerald-600">Rs {totalPaid.toLocaleString()}</td>
                        <td className="py-3 px-4 text-sm text-right font-bold" style={{ color: totalExp - totalPaid > 0 ? 'hsl(0, 70%, 55%)' : 'hsl(152, 70%, 45%)' }}>
                          Rs {(totalExp - totalPaid).toLocaleString()}</td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>
        </>
      )}

      {/* STUDENT HISTORY */}
      {viewMode === 'student' && (
        <>
          <div className="glass-card p-4 mb-6">
            <label className="text-sm font-medium text-foreground mb-2 block">Select Student</label>
            <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
              <SelectTrigger className="max-w-md"><SelectValue placeholder="Choose a student..." /></SelectTrigger>
              <SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.name} ({s.roll_no})</SelectItem>)}</SelectContent>
            </Select>
          </div>
          {selectedStudent && (
            <>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 mb-6">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold text-primary-foreground" style={{ background: 'var(--gradient-primary)' }}>
                    {selectedStudent.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-foreground">{selectedStudent.name}</h3>
                    <p className="text-sm text-muted-foreground">{selectedStudent.roll_no} • {selectedStudent.department}</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                      <div><p className="text-xs text-muted-foreground">Monthly Fee</p><p className="text-sm font-bold">Rs {selectedStudent.fee_per_month.toLocaleString()}</p></div>
                      <div><p className="text-xs text-muted-foreground">Registration</p><p className="text-sm font-bold">Rs {selectedStudent.registration_fee.toLocaleString()}</p></div>
                      <div><p className="text-xs text-muted-foreground">Duration</p><p className="text-sm font-bold">{selectedStudent.course_duration_months} months</p></div>
                      <div><p className="text-xs text-muted-foreground">Grand Total</p><p className="text-sm font-bold text-primary">Rs {((selectedStudent.fee_per_month * selectedStudent.course_duration_months) + selectedStudent.registration_fee).toLocaleString()}</p></div>
                    </div>
                  </div>
                </div>
                {(() => {
                  const totalPaid = studentFeeHistory.reduce((s, f) => s + f.paid_amount, 0);
                  const grandTotal = (selectedStudent.fee_per_month * selectedStudent.course_duration_months) + selectedStudent.registration_fee;
                  const pct = grandTotal > 0 ? Math.round((totalPaid / grandTotal) * 100) : 0;
                  return (
                    <div className="mt-4">
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>Total Paid: Rs {totalPaid.toLocaleString()}</span><span>{pct}%</span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-muted/50 overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1 }}
                          className="h-full rounded-full" style={{ background: 'var(--gradient-primary)' }} />
                      </div>
                    </div>
                  );
                })()}
              </motion.div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
                <div className="p-4 border-b border-border"><h3 className="text-sm font-semibold text-foreground">Month-by-Month History</h3></div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Month</th>
                        <th className="text-right text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Fee</th>
                        <th className="text-right text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Paid</th>
                        <th className="text-right text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Balance</th>
                        <th className="text-center text-xs font-semibold text-muted-foreground uppercase py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentFeeHistory.map((f, i) => (
                        <motion.tr key={f.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                          className="border-b border-border/50 hover:bg-muted/30">
                          <td className="py-3 px-4 text-sm font-medium text-foreground">{formatMonth(f.month)}</td>
                          <td className="py-3 px-4 text-sm text-right">Rs {f.fee_amount.toLocaleString()}</td>
                          <td className="py-3 px-4 text-sm text-right font-medium">Rs {f.paid_amount.toLocaleString()}</td>
                          <td className="py-3 px-4 text-sm text-right font-bold" style={{ color: f.fee_amount - f.paid_amount > 0 ? 'hsl(0, 70%, 55%)' : 'hsl(152, 70%, 45%)' }}>
                            Rs {(f.fee_amount - f.paid_amount).toLocaleString()}</td>
                          <td className="py-3 px-4 text-center">
                            <Badge variant="secondary" className={`${STATUS_COLORS[f.status as keyof typeof STATUS_COLORS]} border-0 text-xs font-semibold`}>
                              {f.status.charAt(0).toUpperCase() + f.status.slice(1)}
                            </Badge>
                          </td>
                        </motion.tr>
                      ))}
                      {studentFeeHistory.length === 0 && <tr><td colSpan={5} className="py-12 text-center text-muted-foreground">No fee records</td></tr>}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            </>
          )}
        </>
      )}

      {/* MASTER TABLE: All Students × All Months */}
      {viewMode === 'master' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
          <div className="p-4 border-b border-border">
            <h3 className="text-sm font-semibold text-foreground">Complete Fee Matrix — All Students × All Months</h3>
            <p className="text-xs text-muted-foreground mt-1">Quick overview of every student's fee status across all months</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-3 font-semibold text-muted-foreground uppercase sticky left-0 bg-card z-10">Student</th>
                  {masterTableData.months.map(m => (
                    <th key={m} className="text-center py-3 px-2 font-semibold text-muted-foreground uppercase whitespace-nowrap">{formatMonth(m)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {masterTableData.students.map((st, i) => (
                  <motion.tr key={st.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                    className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-2 px-3 sticky left-0 bg-card z-10">
                      <p className="font-medium text-foreground text-xs">{st.name}</p>
                      <p className="text-[10px] text-muted-foreground">{st.roll_no}</p>
                    </td>
                    {masterTableData.months.map(m => {
                      const fee = masterTableData.fees.find(f => f.student_id === st.id && f.month === m);
                      if (!fee) return <td key={m} className="py-2 px-2 text-center text-muted-foreground">—</td>;
                      const bg = fee.status === 'paid' ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                        : fee.status === 'partial' ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400'
                        : 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400';
                      return (
                        <td key={m} className="py-2 px-2 text-center">
                          <span className={`inline-block px-2 py-1 rounded text-[10px] font-bold ${bg}`}>
                            {fee.status === 'paid' ? '✓ Paid' : fee.status === 'partial' ? `Rs ${fee.paid_amount.toLocaleString()}` : '✗ Unpaid'}
                          </span>
                        </td>
                      );
                    })}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          {masterTableData.students.length === 0 && <div className="p-12 text-center text-muted-foreground">No data</div>}
        </motion.div>
      )}

      {/* Voucher / Mark Paid Dialog */}
      <Dialog open={voucherOpen} onOpenChange={setVoucherOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Receipt className="w-5 h-5 text-primary" /> Record Payment</DialogTitle>
          </DialogHeader>
          {voucherFee && (
            <div className="space-y-4 pt-2">
              <div className="p-3 rounded-lg bg-muted/40 border border-border">
                <p className="text-xs text-muted-foreground">Student</p>
                <p className="text-sm font-bold text-foreground">{(voucherFee as any).students?.name} ({(voucherFee as any).students?.roll_no})</p>
                <div className="grid grid-cols-3 gap-2 mt-2 text-xs">
                  <div><p className="text-muted-foreground">Fee</p><p className="font-bold">Rs {voucherFee.fee_amount.toLocaleString()}</p></div>
                  <div><p className="text-muted-foreground">Paid</p><p className="font-bold">Rs {voucherFee.paid_amount.toLocaleString()}</p></div>
                  <div><p className="text-muted-foreground">Balance</p><p className="font-bold text-destructive">Rs {(voucherFee.fee_amount - voucherFee.paid_amount).toLocaleString()}</p></div>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Voucher / Receipt No <span className="text-destructive">*</span></label>
                <Input value={voucherNo} onChange={e => setVoucherNo(e.target.value)} placeholder="e.g. V-2026-0042" autoFocus />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Amount Received (Rs) <span className="text-destructive">*</span></label>
                <Input type="number" value={voucherPaidAmount} onChange={e => setVoucherPaidAmount(e.target.value)} />
              </div>
              <Button onClick={submitMarkPaid} className="w-full">Save Payment</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Fees;
