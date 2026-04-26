import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export type TabKey = 'students' | 'attendance' | 'enrollment' | 'fees' | 'devices' | 'about';
export type PermAction = 'read' | 'write' | 'update' | 'delete';

export const ALL_TABS: { key: TabKey; label: string }[] = [
  { key: 'students', label: 'Students' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'enrollment', label: 'Enrollment' },
  { key: 'fees', label: 'Fee Management' },
  { key: 'devices', label: 'Devices' },
  { key: 'about', label: 'About' },
];

export interface Permission {
  id?: string;
  user_id: string;
  tab: string;
  can_read: boolean;
  can_write: boolean;
  can_update: boolean;
  can_delete: boolean;
}

// Fetch all permissions (master view)
export const useAllPermissions = () => useQuery({
  queryKey: ['user_permissions_all'],
  queryFn: async () => {
    const { data, error } = await supabase.from('user_permissions').select('*');
    if (error) throw error;
    return data as Permission[];
  },
});

// Fetch current user's permissions (for sidebar/buttons gating)
export const useMyPermissions = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['user_permissions_me', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from('user_permissions').select('*').eq('user_id', user!.id);
      if (error) throw error;
      return data as Permission[];
    },
  });
};

export const useUpsertPermission = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (p: Permission) => {
      const { error } = await supabase.from('user_permissions').upsert(
        { user_id: p.user_id, tab: p.tab, can_read: p.can_read, can_write: p.can_write, can_update: p.can_update, can_delete: p.can_delete },
        { onConflict: 'user_id,tab' }
      );
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['user_permissions_all'] });
      qc.invalidateQueries({ queryKey: ['user_permissions_me'] });
    },
  });
};

// Hook to check a single tab/action — falls back to role defaults
export const useCan = () => {
  const { isMaster, isAdmin, role } = useAuth();
  const { data: perms = [] } = useMyPermissions();

  return (tab: TabKey, action: PermAction = 'read'): boolean => {
    // Master: full access always
    if (isMaster) return true;

    // Find an explicit permission row
    const p = perms.find(x => x.tab === tab);
    if (p) {
      if (action === 'read') return p.can_read;
      if (action === 'write') return p.can_write;
      if (action === 'update') return p.can_update;
      if (action === 'delete') return p.can_delete;
    }

    // Fallback role defaults (when no explicit permission row exists)
    // admin: full CRUD, manager: read + write only (NEVER delete)
    if (isAdmin) return true;
    if (role === 'manager') {
      if (action === 'delete') return false;
      if (action === 'update') return false;
      return true; // read + write
    }
    return false;
  };
};
