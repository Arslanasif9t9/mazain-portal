import Header from '@/components/layout/Header';
import { useAttendance, useDeleteAttendance, useAddAttendance } from '@/hooks/useAttendance';
import { useStudents } from '@/hooks/useStudents';
import { useAuth } from '@/contexts/AuthContext';
import { useCan } from '@/hooks/usePermissions';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Download, CheckCircle2, Clock, AlertCircle, Trash2, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const statusConfig = {
  present: { icon: CheckCircle2, color: 'text-success', bg: 'bg-success/10', label: 'Present' },
  late: { icon: Clock, color: 'text-warning', bg: 'bg-warning/10', label: 'Late' },
  absent: { icon: AlertCircle, color: 'text-destructive', bg: 'bg-destructive/10', label: 'Absent' },
};

const Attendance = () => {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [manualOpen, setManualOpen] = useState(false);
  const [manualStudent, setManualStudent] = useState('');
  const [manualStatus, setManualStatus] = useState<'present' | 'late' | 'absent'>('present');
  const { isAdmin } = useAuth();
  const can = useCan();
  const canWrite = can('attendance', 'write');
  const canDelete = can('attendance', 'delete');
  const { data: records = [], isLoading } = useAttendance();
  const { data: students = [] } = useStudents();
  const deleteMutation = useDeleteAttendance();
  const addMutation = useAddAttendance();

  const handleManualMark = async () => {
    if (!manualStudent) { toast.error('Select a student'); return; }
    try {
      await addMutation.mutateAsync({
        student_id: manualStudent,
        status: manualStatus,
        device_id: 'MANUAL_ENTRY',
        timestamp: new Date().toISOString(),
      });
      const s = students.find(s => s.id === manualStudent);
      toast.success(`Marked ${s?.name} as ${manualStatus.toUpperCase()}`);
      setManualOpen(false);
      setManualStudent('');
    } catch (e: any) {
      toast.error(e.message || 'Failed to mark attendance');
    }
  };

  const filtered = records.filter(r => {
    const student = (r as any).students;
    const name = student?.name || '';
    const rollNo = student?.roll_no || '';
    const matchSearch = name.toLowerCase().includes(search.toLowerCase()) || rollNo.toLowerCase().includes(search.toLowerCase());
    const matchDate = !dateFilter || r.timestamp.startsWith(dateFilter);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchSearch && matchDate && matchStatus;
  });

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Record deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleExport = () => {
    const csv = ['Student,Roll No,Department,Date,Status,Device', ...filtered.map(r => {
      const student = (r as any).students;
      const dt = new Date(r.timestamp);
      return `${student?.name},${student?.roll_no},${student?.department},${dt.toLocaleString()},${r.status},${r.device_id}`;
    })].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'attendance.csv';
    a.click();
    toast.success('CSV exported');
  };

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;

  return (
    <div>
      <Header title="Attendance Logs" subtitle="View and export attendance records" />

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or roll no..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-muted/50 border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50" />
        </div>
        <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}
          className="px-4 py-2.5 rounded-lg bg-muted/50 border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 rounded-lg bg-muted/50 border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50">
          <option value="all">All Status</option>
          <option value="present">Present</option>
          <option value="late">Late</option>
          <option value="absent">Absent</option>
        </select>
        {canWrite && (
          <motion.button onClick={() => setManualOpen(true)} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-primary/30 text-primary hover:bg-primary/10">
            <Plus className="w-4 h-4" /> Manual Entry
          </motion.button>
        )}
        <motion.button onClick={handleExport} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-primary-foreground" style={{ background: 'var(--gradient-primary)' }}>
          <Download className="w-4 h-4" /> Export CSV
        </motion.button>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Student</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Roll No</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Department</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date & Time</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Device</th>
                <th className="text-right p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((record, i) => {
                const student = (record as any).students;
                const config = statusConfig[record.status as keyof typeof statusConfig] || statusConfig.present;
                const Icon = config.icon;
                const dt = new Date(record.timestamp);
                return (
                  <motion.tr key={record.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="p-4 font-medium text-foreground">{student?.name || 'Unknown'}</td>
                    <td className="p-4 font-mono text-xs text-muted-foreground">{student?.roll_no || '—'}</td>
                    <td className="p-4 text-muted-foreground">{student?.department || '—'}</td>
                    <td className="p-4 text-muted-foreground">{dt.toLocaleDateString()} {dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full ${config.bg} ${config.color} text-xs font-medium`}>
                        <Icon className="w-3 h-3" /> {config.label}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-xs text-muted-foreground">{record.device_id || '—'}</td>
                    <td className="p-4 text-right">
                      {canDelete ? (
                        <button onClick={() => handleDelete(record.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : <span className="text-xs text-muted-foreground italic">—</span>}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <div className="p-12 text-center text-muted-foreground">No records found</div>}
      </motion.div>

      <AnimatePresence>
        {manualOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setManualOpen(false)}>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="glass-card p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-foreground">Manual Attendance Entry</h3>
                <button onClick={() => setManualOpen(false)} className="p-1 rounded hover:bg-muted">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-muted-foreground mb-4">Use this if the scanner is offline or returns wrong IDs.</p>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Student</label>
                  <select value={manualStudent} onChange={(e) => setManualStudent(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-muted/50 border border-border text-sm text-foreground">
                    <option value="">— Select student —</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.roll_no} · {s.name} ({s.department})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Status</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['present', 'late', 'absent'] as const).map(s => (
                      <button key={s} onClick={() => setManualStatus(s)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${manualStatus === s ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>
                        {s.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 mt-6">
                <button onClick={() => setManualOpen(false)} className="flex-1 px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted/50">
                  Cancel
                </button>
                <button onClick={handleManualMark} disabled={addMutation.isPending}
                  className="flex-1 px-4 py-2 rounded-lg text-sm font-medium text-primary-foreground disabled:opacity-50"
                  style={{ background: 'var(--gradient-primary)' }}>
                  {addMutation.isPending ? 'Marking…' : 'Mark Attendance'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Attendance;
