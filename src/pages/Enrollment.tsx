import Header from '@/components/layout/Header';
import { motion, AnimatePresence } from 'framer-motion';
import { Fingerprint, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useStudents, useUpdateStudent } from '@/hooks/useStudents';
import { SCAN_EVENT } from '@/hooks/useAttendancePolling';
import { toast } from 'sonner';

const Enrollment = () => {
  const [selectedStudent, setSelectedStudent] = useState('');
  const [enrollState, setEnrollState] = useState<'idle' | 'scanning' | 'success' | 'error'>('idle');
  const [capturedId, setCapturedId] = useState('');
  const { data: students = [] } = useStudents();
  const updateMutation = useUpdateStudent();

  const unenrolled = students.filter(s => !s.fingerprint_id);
  const enrolled = students.filter(s => s.fingerprint_id);

  // Auto-capture: when enrolling, intercept any scan from the API and assign it
  useEffect(() => {
    const handler = async (e: Event) => {
      if (enrollState !== 'scanning' || !selectedStudent) return;
      const id = String((e as CustomEvent).detail?.id ?? '');
      if (!id) return;
      if (students.some(s => s.fingerprint_id === id)) {
        toast.error(`ID ${id} already enrolled`);
        setEnrollState('error');
        setTimeout(() => setEnrollState('idle'), 2500);
        return;
      }
      setCapturedId(id);
      try {
        await updateMutation.mutateAsync({ id: selectedStudent, fingerprint_id: id });
        setEnrollState('success');
        toast.success(`Enrolled ID ${id}`);
        setSelectedStudent('');
        setTimeout(() => { setEnrollState('idle'); setCapturedId(''); }, 3000);
      } catch {
        setEnrollState('error');
        setTimeout(() => setEnrollState('idle'), 2500);
      }
    };
    window.addEventListener(SCAN_EVENT, handler);
    return () => window.removeEventListener(SCAN_EVENT, handler);
  }, [enrollState, selectedStudent, students, updateMutation]);

  const [manualId, setManualId] = useState('');

  const handleEnroll = () => {
    if (!selectedStudent) { toast.error('Select a student first'); return; }
    setEnrollState('scanning');
    setCapturedId('');
    toast.info('Place finger on scanner — waiting for ID...');
  };

  const handleManualEnroll = async () => {
    if (!selectedStudent) { toast.error('Select a student first'); return; }
    const id = manualId.trim();
    if (!id) { toast.error('Enter a fingerprint ID'); return; }
    if (students.some(s => s.fingerprint_id === id)) { toast.error(`ID ${id} already enrolled`); return; }
    setCapturedId(id);
    try {
      await updateMutation.mutateAsync({ id: selectedStudent, fingerprint_id: id });
      setEnrollState('success');
      toast.success(`Enrolled ID ${id}`);
      setSelectedStudent('');
      setManualId('');
      setTimeout(() => { setEnrollState('idle'); setCapturedId(''); }, 3000);
    } catch {
      setEnrollState('error');
      setTimeout(() => setEnrollState('idle'), 2500);
    }
  };

  return (
    <div>
      <Header title="Fingerprint Enrollment" subtitle="Register student fingerprints for attendance" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8">
          <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
            <Fingerprint className="w-5 h-5 text-primary" /> Enroll New Fingerprint
          </h3>
          <div className="mb-6">
            <label className="text-sm font-medium text-muted-foreground mb-2 block">Select Student</label>
            <select value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-muted/50 border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50">
              <option value="">Choose a student...</option>
              {unenrolled.map(s => <option key={s.id} value={s.id}>{s.name} — {s.roll_no}</option>)}
            </select>
          </div>
          <div className="flex flex-col items-center py-8">
            <motion.div className={`relative w-28 h-28 rounded-full flex items-center justify-center mb-6 ${enrollState === 'scanning' ? 'pulse-ring' : ''}`}
              style={{ background: enrollState === 'success' ? 'hsl(152,70%,50%,0.1)' : enrollState === 'error' ? 'hsl(0,72%,55%,0.1)' : 'hsl(168,80%,48%,0.05)' }}>
              <div className="absolute inset-0 rounded-full border-2 border-primary/20" />
              <AnimatePresence mode="wait">
                {enrollState === 'idle' && <motion.div key="idle"><Fingerprint className="w-10 h-10 text-primary/50" /></motion.div>}
                {enrollState === 'scanning' && <motion.div key="scan" animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1 }}><Fingerprint className="w-10 h-10 text-primary" /></motion.div>}
                {enrollState === 'success' && <motion.div key="success" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}><CheckCircle2 className="w-10 h-10 text-success" /></motion.div>}
                {enrollState === 'error' && <motion.div key="error" initial={{ scale: 0 }} animate={{ scale: 1 }}><XCircle className="w-10 h-10 text-destructive" /></motion.div>}
              </AnimatePresence>
            </motion.div>
            <p className="text-sm text-muted-foreground mb-6 text-center">
              {enrollState === 'idle' && 'Click Start, then scan finger on USB device'}
              {enrollState === 'scanning' && 'Waiting for scan from API...'}
              {enrollState === 'success' && `Enrolled! ID: ${capturedId}`}
              {enrollState === 'error' && 'Failed — try again'}
            </p>
            <motion.button onClick={handleEnroll} disabled={!selectedStudent || enrollState !== 'idle'} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="px-6 py-3 rounded-lg text-sm font-medium text-primary-foreground disabled:opacity-40 disabled:cursor-not-allowed" style={{ background: 'var(--gradient-primary)' }}>
              {enrollState === 'scanning' ? 'Scanning...' : 'Start Enrollment'}
            </motion.button>
          </div>
          <div className="mt-2 pt-4 border-t border-border">
            <label className="text-xs font-medium text-muted-foreground mb-2 block uppercase tracking-wider">Or enter ID manually</label>
            <div className="flex gap-2">
              <input value={manualId} onChange={(e) => setManualId(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleManualEnroll()}
                placeholder="Enter fingerprint ID…"
                className="flex-1 px-3 py-2 rounded-lg bg-muted/50 border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50" />
              <button onClick={handleManualEnroll} disabled={!selectedStudent || !manualId.trim()}
                className="px-4 py-2 rounded-lg text-sm font-medium text-primary-foreground disabled:opacity-40"
                style={{ background: 'var(--gradient-primary)' }}>
                Enroll
              </button>
            </div>
          </div>
          <div className="mt-4 p-4 rounded-lg bg-warning/5 border border-warning/20 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">Scanner auto-captures the next ID from the API, or use manual entry above.</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-8">
          <h3 className="text-lg font-semibold text-foreground mb-6">Enrolled Students ({enrolled.length})</h3>
          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {enrolled.map((s, i) => (
              <motion.div key={s.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground" style={{ background: 'var(--gradient-primary)' }}>
                  {s.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.roll_no}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                  <Fingerprint className="w-3 h-3" /> {s.fingerprint_id}
                </span>
              </motion.div>
            ))}
            {enrolled.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No enrolled students yet</p>}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Enrollment;
