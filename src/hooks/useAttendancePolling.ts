import { useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

const API_URL = 'https://trapped-rubber-obstruct.ngrok-free.dev/getperson';
const POLL_INTERVAL = 1500;

// Global event so other pages (Enrollment) can listen for raw scans.
// Manual buttons (FingerprintScanner "Fetch Now" / "Submit ID") also dispatch this.
export const SCAN_EVENT = 'fingerprint:scan';

// LocalStorage key for the autofetch toggle (default OFF — to avoid spammy polling)
export const AUTOFETCH_KEY = 'mazain.autofetch.enabled';
export const getAutofetchEnabled = () => localStorage.getItem(AUTOFETCH_KEY) === '1';
export const setAutofetchEnabled = (on: boolean) => {
  localStorage.setItem(AUTOFETCH_KEY, on ? '1' : '0');
  window.dispatchEvent(new CustomEvent('fingerprint:autofetch-changed', { detail: { on } }));
};

export const useAttendancePolling = (enabled: boolean = true) => {
  const qc = useQueryClient();
  // Persistent dedup — these IDs were already processed (silently ignored next time)
  const seenIds = useRef<Set<string>>(new Set());
  // Track whether the trigger came from autopolling (silent on dup) vs manual (always show)
  const lastSourceWasAuto = useRef<boolean>(false);

  const processAttendance = useCallback(async (fingerprintId: string, source: 'auto' | 'manual') => {
    // SILENT DEDUP for auto: if we've already seen this ID in this session, do nothing at all.
    if (source === 'auto' && seenIds.current.has(fingerprintId)) return;

    // Enrollment page listens to SCAN_EVENT directly — skip attendance there
    if (window.location.pathname.includes('/enrollment')) return;

    const { data: student } = await supabase
      .from('students')
      .select('id, name, roll_no')
      .eq('fingerprint_id', fingerprintId)
      .maybeSingle();

    if (!student) {
      // Manual entry → show error; auto → silent
      if (source === 'manual') toast.error(`Unknown fingerprint ID: ${fingerprintId}`);
      seenIds.current.add(fingerprintId);
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const { data: existing } = await supabase
      .from('attendance')
      .select('id')
      .eq('student_id', student.id)
      .gte('timestamp', `${today}T00:00:00`)
      .lte('timestamp', `${today}T23:59:59`)
      .maybeSingle();

    if (existing) {
      if (source === 'manual') toast.info(`${student.name} already marked today`);
      seenIds.current.add(fingerprintId);
      return;
    }

    const d = new Date();
    const status = (d.getHours() > 8 || (d.getHours() === 8 && d.getMinutes() > 30)) ? 'late' : 'present';

    const { error } = await supabase.from('attendance').insert({
      student_id: student.id, status, device_id: source === 'auto' ? 'AUTO_SCANNER' : 'LOCAL_SCANNER', timestamp: d.toISOString(),
    });

    if (error) {
      if (source === 'manual') toast.error('Failed to mark attendance');
      return;
    }
    // Toast on first mark for both sources
    toast.success(`${student.name} (${student.roll_no}) — ${status.toUpperCase()}`);
    seenIds.current.add(fingerprintId);
    qc.invalidateQueries({ queryKey: ['attendance'] });
  }, [qc]);

  // Listen to manual scan events (from FingerprintScanner buttons) — process attendance
  useEffect(() => {
    const onScan = (e: Event) => {
      const id = (e as CustomEvent).detail?.id;
      if (!id) return;
      const source = lastSourceWasAuto.current ? 'auto' : 'manual';
      lastSourceWasAuto.current = false; // reset
      processAttendance(String(id), source);
    };
    window.addEventListener(SCAN_EVENT, onScan);
    return () => window.removeEventListener(SCAN_EVENT, onScan);
  }, [processAttendance]);

  // Polling loop — only when global enabled flag is on
  useEffect(() => {
    if (!enabled) return;

    let interval: ReturnType<typeof setInterval> | null = null;

    const startPolling = () => {
      if (interval) return;
      const poll = async () => {
        try {
          const res = await fetch(API_URL, { signal: AbortSignal.timeout(1200), headers: { 'ngrok-skip-browser-warning': 'true' } });
          if (!res.ok) {
            window.dispatchEvent(new CustomEvent('fingerprint:status', { detail: { online: false } }));
            return;
          }
          const data = await res.json();
          const id = data?.id ? String(data.id) : null;
          // Status event — but suppress liveId display for already-seen IDs (no UI flicker)
          const isDup = id ? seenIds.current.has(id) : false;
          window.dispatchEvent(new CustomEvent('fingerprint:status', { detail: { online: true, id: isDup ? null : id } }));
          if (id) {
            lastSourceWasAuto.current = true;
            window.dispatchEvent(new CustomEvent(SCAN_EVENT, { detail: { id } }));
          }
        } catch {
          window.dispatchEvent(new CustomEvent('fingerprint:status', { detail: { online: false } }));
        }
      };
      poll();
      interval = setInterval(poll, POLL_INTERVAL);
    };

    const stopPolling = () => {
      if (interval) { clearInterval(interval); interval = null; }
      window.dispatchEvent(new CustomEvent('fingerprint:status', { detail: { online: false } }));
    };

    if (getAutofetchEnabled()) startPolling();

    const onChange = (e: Event) => {
      const on = (e as CustomEvent).detail?.on;
      if (on) startPolling(); else stopPolling();
    };
    window.addEventListener('fingerprint:autofetch-changed', onChange);

    return () => {
      stopPolling();
      window.removeEventListener('fingerprint:autofetch-changed', onChange);
    };
  }, [enabled]);
};
