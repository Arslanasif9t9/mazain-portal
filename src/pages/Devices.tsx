import Header from '@/components/layout/Header';
import { useDevices, useAddDevice, useDeleteDevice } from '@/hooks/useDevices';
import { motion, AnimatePresence } from 'framer-motion';
import { MonitorSmartphone, Wifi, WifiOff, Clock, Plus, Trash2, X, Save } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const Devices = () => {
  const { data: devices = [], isLoading } = useDevices();
  const addMutation = useAddDevice();
  const deleteMutation = useDeleteDevice();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ device_name: '', status: 'connected' as 'connected' | 'disconnected' });

  const handleAdd = async () => {
    if (!form.device_name) { toast.error('Enter device name'); return; }
    try {
      await addMutation.mutateAsync({ device_name: form.device_name, status: form.status });
      toast.success('Device added');
      setShowForm(false);
      setForm({ device_name: '', status: 'connected' });
    } catch (err: any) { toast.error(err.message); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this device?')) return;
    try { await deleteMutation.mutateAsync(id); toast.success('Device deleted'); }
    catch { toast.error('Failed to delete'); }
  };

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;

  return (
    <div>
      <Header title="Devices" subtitle="Manage connected fingerprint scanners" />
      <div className="flex justify-end mb-6">
        <motion.button onClick={() => setShowForm(true)} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-primary-foreground" style={{ background: 'var(--gradient-primary)' }}>
          <Plus className="w-4 h-4" /> Add Device
        </motion.button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="glass-card p-6 mb-6 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">Add New Device</h3>
              <button onClick={() => setShowForm(false)} className="p-1 rounded hover:bg-muted/50 text-muted-foreground"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-1 block">Device Name</label>
                <input value={form.device_name} onChange={e => setForm({ ...form, device_name: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-muted/50 border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50" />
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-1 block">Status</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as any })}
                  className="w-full px-3 py-2.5 rounded-lg bg-muted/50 border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50">
                  <option value="connected">Connected</option>
                  <option value="disconnected">Disconnected</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end mt-4">
              <motion.button onClick={handleAdd} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-primary-foreground" style={{ background: 'var(--gradient-primary)' }}>
                <Save className="w-4 h-4" /> Save
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {devices.map((device, i) => {
          const isConnected = device.status === 'connected';
          return (
            <motion.div key={device.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} whileHover={{ y: -4 }}
              className="glass-card-hover p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 rounded-xl" style={{ background: isConnected ? 'linear-gradient(135deg, hsl(152,70%,50%), hsl(168,80%,48%))' : 'hsl(var(--muted))' }}>
                  <MonitorSmartphone className={`w-5 h-5 ${isConnected ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${isConnected ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                    {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                    {isConnected ? 'Connected' : 'Offline'}
                  </span>
                  <button onClick={() => handleDelete(device.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <h3 className="text-base font-semibold text-foreground mb-1">{device.device_name}</h3>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" /> Last seen: {new Date(device.last_seen).toLocaleString()}
              </div>
            </motion.div>
          );
        })}
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="glass-card p-6 mt-8">
        <h3 className="text-lg font-semibold text-foreground mb-4">Python Device Service Setup</h3>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>To connect a USB fingerprint scanner, run the Python service on the host machine:</p>
          <div className="p-4 rounded-lg bg-muted/30 font-mono text-xs text-foreground">
            <p className="text-primary"># Install dependencies</p>
            <p>pip install pyfingerprint flask requests</p>
            <br />
            <p className="text-primary"># Run the service</p>
            <p>python fingerprint_service.py --api-url http://localhost/api --device-id DEVICE_01</p>
          </div>
          <p className="text-xs">The web app polls <code className="bg-muted/50 px-1 rounded">http://localhost/api/getuser</code> every 3 seconds for fingerprint IDs.</p>
        </div>
      </motion.div>
    </div>
  );
};

export default Devices;
