import { motion, AnimatePresence } from 'framer-motion';
import { Fingerprint, CheckCircle2, Wifi, WifiOff, RefreshCw, Send, Zap, ZapOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SCAN_EVENT, getAutofetchEnabled, setAutofetchEnabled } from '@/hooks/useAttendancePolling';
import { Switch } from '@/components/ui/switch';

const API_URL = 'https://trapped-rubber-obstruct.ngrok-free.dev/getperson';

const FingerprintScanner = () => {
  const [scanState, setScanState] = useState<'idle' | 'success'>('idle');
  const [lastScanId, setLastScanId] = useState('');
  const [liveId, setLiveId] = useState<string | null>(null);
  const [online, setOnline] = useState(false);
  const [manualId, setManualId] = useState('');
  const [fetching, setFetching] = useState(false);
  const [autofetch, setAutofetch] = useState(getAutofetchEnabled());

  useEffect(() => {
    const onScan = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setLastScanId(String(detail?.id ?? ''));
      setScanState('success');
      setTimeout(() => setScanState('idle'), 2500);
    };
    const onStatus = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setOnline(!!detail?.online);
      // Only update liveId when there's a *new* (non-duplicate) id; dups arrive as null
      if (detail?.id !== undefined) setLiveId(detail.id ?? null);
    };
    window.addEventListener(SCAN_EVENT, onScan);
    window.addEventListener('fingerprint:status', onStatus);
    return () => {
      window.removeEventListener(SCAN_EVENT, onScan);
      window.removeEventListener('fingerprint:status', onStatus);
    };
  }, []);

  const toggleAutofetch = (on: boolean) => {
    setAutofetch(on);
    setAutofetchEnabled(on);
    if (!on) { setLiveId(null); setOnline(false); }
  };

  // Manual fetch — works regardless of autofetch toggle
  const fetchNow = async () => {
    setFetching(true);
    try {
      const res = await fetch(API_URL, { signal: AbortSignal.timeout(3000), headers: { 'ngrok-skip-browser-warning': 'true' } });
      const data = await res.json();
      if (data?.id) {
        const id = String(data.id);
        window.dispatchEvent(new CustomEvent(SCAN_EVENT, { detail: { id } }));
        window.dispatchEvent(new CustomEvent('fingerprint:status', { detail: { online: true, id } }));
      }
    } catch {
      window.dispatchEvent(new CustomEvent('fingerprint:status', { detail: { online: false } }));
    } finally {
      setFetching(false);
    }
  };

  const submitManual = () => {
    const id = manualId.trim();
    if (!id) return;
    window.dispatchEvent(new CustomEvent(SCAN_EVENT, { detail: { id } }));
    setManualId('');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6 flex flex-col items-center">
      <div className="flex items-center justify-between w-full mb-1">
        <h3 className="text-lg font-semibold text-foreground">Scanner Status</h3>
        {autofetch ? (
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${online ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
            {online ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {online ? 'Online' : 'Offline'}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-muted text-muted-foreground">
            <ZapOff className="w-3 h-3" /> Manual
          </span>
        )}
      </div>
      <p className="text-xs text-muted-foreground mb-4 truncate max-w-full">{API_URL}</p>

      {/* Auto-fetch toggle */}
      <div className="w-full flex items-center justify-between gap-2 mb-4 p-3 rounded-lg bg-muted/40 border border-border">
        <div className="flex items-center gap-2">
          {autofetch ? <Zap className="w-4 h-4 text-primary" /> : <ZapOff className="w-4 h-4 text-muted-foreground" />}
          <div>
            <p className="text-xs font-semibold text-foreground">Auto-fetch from API</p>
            <p className="text-[10px] text-muted-foreground">{autofetch ? 'Polling every 1.5s' : 'Off — use buttons below'}</p>
          </div>
        </div>
        <Switch checked={autofetch} onCheckedChange={toggleAutofetch} />
      </div>

      <div className="relative w-32 h-32 rounded-full flex items-center justify-center mb-4">
        <div className={`absolute inset-0 rounded-full border-2 ${scanState === 'success' ? 'border-success' : 'border-primary/30'} ${scanState === 'idle' ? 'pulse-ring' : ''}`} />
        <div className={`absolute inset-4 rounded-full ${scanState === 'success' ? 'bg-success/10' : 'bg-primary/5'}`} />
        <AnimatePresence mode="wait">
          {scanState === 'idle' && <motion.div key="idle" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><Fingerprint className="w-12 h-12 text-primary animate-pulse" /></motion.div>}
          {scanState === 'success' && <motion.div key="success" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}><CheckCircle2 className="w-12 h-12 text-success" /></motion.div>}
        </AnimatePresence>
      </div>

      <div className="w-full text-center bg-muted/40 rounded-lg p-3 mb-2 border border-border">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Last Captured ID</p>
        <p className="text-lg font-mono font-bold text-primary truncate">
          {liveId ?? lastScanId ?? '—'}
        </p>
      </div>

      <button onClick={fetchNow} disabled={fetching}
        className="w-full mb-2 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border border-primary/30 text-primary hover:bg-primary/10 disabled:opacity-50">
        <RefreshCw className={`w-4 h-4 ${fetching ? 'animate-spin' : ''}`} />
        {fetching ? 'Fetching…' : 'Fetch ID Now'}
      </button>

      <div className="w-full flex gap-2 mb-2">
        <input value={manualId} onChange={(e) => setManualId(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submitManual()}
          placeholder="Enter ID manually…"
          className="flex-1 px-3 py-2 rounded-lg bg-muted/50 border border-border text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50" />
        <button onClick={submitManual}
          className="px-3 py-2 rounded-lg text-sm font-medium text-primary-foreground"
          style={{ background: 'var(--gradient-primary)' }}>
          <Send className="w-4 h-4" />
        </button>
      </div>

      {autofetch && !online && (
        <p className="text-[10px] text-muted-foreground text-center mt-1 leading-relaxed">
          Scanner API unreachable. Make sure the ngrok tunnel is running, or use manual entry.
        </p>
      )}
    </motion.div>
  );
};

export default FingerprintScanner;
