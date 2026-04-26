import Header from '@/components/layout/Header';
import { useStudents, useAddStudent, useUpdateStudent, useDeleteStudent } from '@/hooks/useStudents';
import { useCan } from '@/hooks/usePermissions';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Fingerprint, Edit, Trash2, X, Save, DollarSign, Calendar, FileText, Phone, CreditCard } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const emptyForm = {
  name: '', roll_no: '', department: '', course: '',
  contact: '', cnic: '', email: '',
  fingerprint_id: null as string | null,
  enrolled_at: new Date().toISOString().split('T')[0],
  fee_per_month: 0, course_duration_months: 48, registration_fee: 0,
};

const Students = () => {
  const [search, setSearch] = useState('');
  const { data: students = [], isLoading } = useStudents();
  const addMutation = useAddStudent();
  const updateMutation = useUpdateStudent();
  const deleteMutation = useDeleteStudent();
  const can = useCan();
  const canWrite = can('students', 'write');
  const canUpdate = can('students', 'update');
  const canDelete = can('students', 'delete');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll_no.toLowerCase().includes(search.toLowerCase()) ||
    s.department.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => { setEditId(null); setForm(emptyForm); setShowForm(true); };

  const handleEdit = (id: string) => {
    const s = students.find(st => st.id === id);
    if (!s) return;
    setEditId(id);
    setForm({
      name: s.name, roll_no: s.roll_no, department: s.department, course: s.course,
      contact: s.contact || '', cnic: s.cnic || '', email: (s as any).email || '',
      fingerprint_id: s.fingerprint_id, enrolled_at: s.enrolled_at,
      fee_per_month: s.fee_per_month, course_duration_months: s.course_duration_months, registration_fee: s.registration_fee,
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.roll_no || !form.course) {
      toast.error('Name, Roll No and Course are required'); return;
    }
    if (form.fee_per_month <= 0) {
      toast.error('Fee per month is required'); return;
    }
    try {
      if (editId) {
        await updateMutation.mutateAsync({ id: editId, ...form });
        toast.success('Student updated');
      } else {
        await addMutation.mutateAsync(form);
        toast.success('Student added & fee record created automatically');
      }
      setShowForm(false);
    } catch (err: any) {
      toast.error(err.message || 'Failed to save');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this student?')) return;
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Student deleted');
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete');
    }
  };

  const inputClass = "w-full px-3 py-2.5 rounded-lg bg-muted/50 border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50";

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;

  return (
    <div>
      <Header title="Students" subtitle="Manage student records, enrollment & fee structure" />

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students..." className={`${inputClass} pl-9`} />
        </div>
        {canWrite && (
          <motion.button onClick={handleAdd} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-primary-foreground" style={{ background: 'var(--gradient-primary)' }}>
            <Plus className="w-4 h-4" /> Add Student
          </motion.button>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="glass-card p-6 mb-6 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">{editId ? 'Edit Student' : 'Add New Student'}</h3>
              <button onClick={() => setShowForm(false)} className="p-1 rounded hover:bg-muted/50 text-muted-foreground"><X className="w-4 h-4" /></button>
            </div>

            {/* Personal Info */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2"><FileText className="w-3.5 h-3.5" /> Personal Information</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Roll No *</label>
                  <input value={form.roll_no} onChange={e => setForm({ ...form, roll_no: e.target.value })} placeholder="CS-2024-001" className={inputClass} />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Name *</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Course *</label>
                  <input value={form.course} onChange={e => setForm({ ...form, course: e.target.value })} placeholder="BS Computer Science" className={inputClass} />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Department</label>
                  <input value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} placeholder="Optional" className={inputClass} />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Email</label>
                  <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="student@example.com" className={inputClass} />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Contact <Phone className="w-3 h-3 inline" /></label>
                  <input value={form.contact} onChange={e => setForm({ ...form, contact: e.target.value })} placeholder="03XX-XXXXXXX" className={inputClass} />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">CNIC <CreditCard className="w-3 h-3 inline" /></label>
                  <input value={form.cnic} onChange={e => setForm({ ...form, cnic: e.target.value })} placeholder="XXXXX-XXXXXXX-X" className={inputClass} />
                </div>
              </div>
            </div>

            {/* Fee Structure */}
            <div className="mb-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2"><DollarSign className="w-3.5 h-3.5" /> Fee Structure</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Fee Per Month (Rs) *</label>
                  <input type="number" value={form.fee_per_month || ''} onChange={e => setForm({ ...form, fee_per_month: Number(e.target.value) })} placeholder="15000" className={inputClass} />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Registration Fee (Rs)</label>
                  <input type="number" value={form.registration_fee || ''} onChange={e => setForm({ ...form, registration_fee: Number(e.target.value) })} placeholder="5000" className={inputClass} />
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1 block">Course Duration (Months)</label>
                  <input type="number" value={form.course_duration_months || ''} onChange={e => setForm({ ...form, course_duration_months: Number(e.target.value) })} placeholder="48" className={inputClass} />
                </div>
              </div>
              {form.fee_per_month > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <p className="text-xs font-semibold text-muted-foreground uppercase mb-2 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Fee Summary Preview</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs">Monthly Fee</p>
                      <p className="font-bold text-foreground">Rs {form.fee_per_month.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Registration</p>
                      <p className="font-bold text-foreground">Rs {(form.registration_fee || 0).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Total Tuition ({form.course_duration_months || 0} mo)</p>
                      <p className="font-bold text-foreground">Rs {(form.fee_per_month * (form.course_duration_months || 0)).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Grand Total</p>
                      <p className="font-bold text-primary text-lg">Rs {((form.fee_per_month * (form.course_duration_months || 0)) + (form.registration_fee || 0)).toLocaleString()}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="flex justify-end mt-4">
              <motion.button onClick={handleSave} disabled={addMutation.isPending || updateMutation.isPending}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-primary-foreground disabled:opacity-50" style={{ background: 'var(--gradient-primary)' }}>
                <Save className="w-4 h-4" /> {editId ? 'Update' : 'Save & Create Fee Record'}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Student</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Roll No</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Contact</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">CNIC</th>
                <th className="text-right p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Fee/Month</th>
                <th className="text-right p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Cost</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Fingerprint</th>
                <th className="text-right p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((student, i) => {
                const totalCost = (student.fee_per_month * student.course_duration_months) + student.registration_fee;
                return (
                  <motion.tr key={student.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground" style={{ background: 'var(--gradient-primary)' }}>
                          {student.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <span className="font-medium text-foreground">{student.name}</span>
                          <p className="text-xs text-muted-foreground">{student.department}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-xs text-muted-foreground">{student.roll_no}</td>
                    <td className="p-4 text-muted-foreground text-xs">{student.contact || '—'}</td>
                    <td className="p-4 text-muted-foreground text-xs">{student.cnic || '—'}</td>
                    <td className="p-4 text-right font-medium text-foreground">Rs {student.fee_per_month.toLocaleString()}</td>
                    <td className="p-4 text-right font-bold text-primary">Rs {totalCost.toLocaleString()}</td>
                    <td className="p-4">
                      {student.fingerprint_id ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-success/10 text-success text-xs font-medium">
                          <Fingerprint className="w-3 h-3" /> Enrolled
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-warning/10 text-warning text-xs font-medium">Pending</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {canUpdate && (
                          <button onClick={() => handleEdit(student.id)} className="p-2 rounded-lg hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"><Edit className="w-4 h-4" /></button>
                        )}
                        {canDelete && (
                          <button onClick={() => handleDelete(student.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
                        )}
                        {!canUpdate && !canDelete && <span className="text-xs text-muted-foreground italic">View only</span>}
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <div className="p-12 text-center text-muted-foreground">{isLoading ? 'Loading...' : 'No students found'}</div>}
      </motion.div>
    </div>
  );
};

export default Students;
