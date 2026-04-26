import Header from '@/components/layout/Header';
import { useUserRoles, useAddRole, useDeleteRole, useProfiles } from '@/hooks/useRoles';
import { useAllPermissions, useUpsertPermission, ALL_TABS, TabKey, PermAction } from '@/hooks/usePermissions';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import { Shield, UserPlus, Trash2, Crown, ShieldCheck, Eye, Settings2, Mail, Lock, User as UserIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';

const roleIcons = { master: Crown, admin: ShieldCheck, manager: Eye };
const roleColors = {
  master: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  admin: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
  manager: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
};

const AdminManagement = () => {
  const { isMaster } = useAuth();
  const { data: roles = [], isLoading } = useUserRoles();
  const { data: profiles = [] } = useProfiles();
  const { data: allPerms = [] } = useAllPermissions();
  const addRoleMutation = useAddRole();
  const deleteRoleMutation = useDeleteRole();
  const upsertPerm = useUpsertPermission();

  // Create user form
  const [createOpen, setCreateOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newRole, setNewRole] = useState<'master' | 'admin' | 'manager'>('admin');
  const [creating, setCreating] = useState(false);

  // Permissions matrix
  const [permUserId, setPermUserId] = useState('');

  const handleCreateUser = async () => {
    if (!newEmail || !newPassword) { toast.error('Email and password required'); return; }
    if (newPassword.length < 6) { toast.error('Password must be at least 6 chars'); return; }
    setCreating(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-user', {
        body: { email: newEmail, password: newPassword, displayName: newDisplayName, role: newRole },
      });
      if (error || (data as any)?.error) throw new Error((data as any)?.error || error?.message);
      toast.success(`${newRole.toUpperCase()} created — ${newEmail}`);
      setCreateOpen(false);
      setNewEmail(''); setNewPassword(''); setNewDisplayName('');
      // Refresh roles + profiles
      window.location.reload();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create user');
    } finally { setCreating(false); }
  };

  const handleRemoveRole = async (id: string) => {
    if (!confirm('Remove this role assignment?')) return;
    try { await deleteRoleMutation.mutateAsync(id); toast.success('Role removed'); }
    catch { toast.error('Failed to remove role'); }
  };

  const togglePerm = async (userId: string, tab: TabKey, action: PermAction, current: boolean) => {
    const existing = allPerms.find(p => p.user_id === userId && p.tab === tab);
    const base = existing || { user_id: userId, tab, can_read: true, can_write: false, can_update: false, can_delete: false };
    const next = { ...base, [`can_${action}`]: !current };
    try {
      await upsertPerm.mutateAsync(next as any);
    } catch (e: any) {
      toast.error(e.message || 'Failed to save permission');
    }
  };

  const getPerm = (userId: string, tab: TabKey) =>
    allPerms.find(p => p.user_id === userId && p.tab === tab) || { can_read: true, can_write: false, can_update: false, can_delete: false };

  if (!isMaster) {
    return (
      <div>
        <Header title="Admin Management" subtitle="Access restricted" />
        <div className="glass-card p-12 text-center">
          <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg font-semibold text-foreground">Master Admin Only</p>
          <p className="text-sm text-muted-foreground mt-2">Only Master admins can manage user roles and permissions.</p>
        </div>
      </div>
    );
  }

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;

  // Selectable users for the permission matrix (exclude master since master has full access)
  const nonMasterRoles = roles.filter((r: any) => r.role !== 'master');
  const selectedRoleEntry = nonMasterRoles.find((r: any) => r.user_id === permUserId);

  return (
    <div>
      <Header title="Admin Management" subtitle="Create users, assign roles, set per-tab permissions" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { role: 'Master', desc: 'Full control. Manages users & permissions.', icon: Crown, color: 'from-amber-500 to-orange-500' },
          { role: 'Admin', desc: 'Manages data. Permissions configurable per-tab.', icon: ShieldCheck, color: 'from-blue-500 to-cyan-500' },
          { role: 'Manager', desc: 'View + add by default. Never deletes (unless granted).', icon: Eye, color: 'from-emerald-500 to-green-500' },
        ].map((item, i) => (
          <motion.div key={item.role} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass-card p-5 relative overflow-hidden">
            <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-20 blur-2xl bg-gradient-to-br ${item.color}`} />
            <div className="relative z-10">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-gradient-to-br ${item.color}`}>
                <item.icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-sm font-bold text-foreground">{item.role}</h3>
              <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Create User */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-primary" /> Create New User
            </h3>
            <p className="text-xs text-muted-foreground mt-1">Set email, password, role — user is ready to log in immediately.</p>
          </div>
          <Button onClick={() => setCreateOpen(true)} className="gap-2" style={{ background: 'var(--gradient-primary)' }}>
            <UserPlus className="w-4 h-4" /> Create User
          </Button>
        </div>
      </motion.div>

      {/* Current Roles */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden mb-8">
        <div className="p-4 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground">Current Users ({roles.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">User</th>
                <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase">Email</th>
                <th className="text-center p-4 text-xs font-semibold text-muted-foreground uppercase">Role</th>
                <th className="text-right p-4 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((r: any) => {
                const RoleIcon = roleIcons[r.role as keyof typeof roleIcons] || Shield;
                return (
                  <tr key={r.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="p-4 font-medium text-foreground">{r.profiles?.display_name || '—'}</td>
                    <td className="p-4 text-muted-foreground">{r.profiles?.email || '—'}</td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase ${roleColors[r.role as keyof typeof roleColors]}`}>
                        <RoleIcon className="w-3 h-3" /> {r.role}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {r.role !== 'master' && (
                          <button onClick={() => setPermUserId(r.user_id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium border border-primary/30 text-primary hover:bg-primary/10 inline-flex items-center gap-1">
                            <Settings2 className="w-3 h-3" /> Permissions
                          </button>
                        )}
                        <button onClick={() => handleRemoveRole(r.id)}
                          className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {roles.length === 0 && <tr><td colSpan={4} className="p-12 text-center text-muted-foreground">No users yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Permissions Matrix */}
      {selectedRoleEntry && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 mb-8">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div>
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-primary" /> Permissions for {(selectedRoleEntry as any).profiles?.display_name || (selectedRoleEntry as any).profiles?.email || 'User'}
              </h3>
              <p className="text-xs text-muted-foreground mt-1">Toggle each permission per tab. Defaults apply if no explicit row exists.</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setPermUserId('')}>Close</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase">Tab</th>
                  {(['read', 'write', 'update', 'delete'] as PermAction[]).map(a => (
                    <th key={a} className="text-center p-3 text-xs font-semibold text-muted-foreground uppercase">{a}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ALL_TABS.map(({ key, label }) => {
                  const p = getPerm(permUserId, key);
                  return (
                    <tr key={key} className="border-b border-border/50">
                      <td className="p-3 font-medium text-foreground">{label}</td>
                      {(['read', 'write', 'update', 'delete'] as PermAction[]).map(a => {
                        const value = (p as any)[`can_${a}`];
                        return (
                          <td key={a} className="p-3 text-center">
                            <Switch checked={value} onCheckedChange={() => togglePerm(permUserId, key, a, value)} />
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Create User Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Create New User</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-sm font-medium text-foreground flex items-center gap-1.5"><UserIcon className="w-3.5 h-3.5" /> Display Name</label>
              <Input value={newDisplayName} onChange={e => setNewDisplayName(e.target.value)} placeholder="John Doe" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email *</label>
              <Input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="user@example.com" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Password *</label>
              <Input type="text" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="At least 6 characters" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Role *</label>
              <Select value={newRole} onValueChange={(v: any) => setNewRole(v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="master">Master</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleCreateUser} disabled={creating} className="w-full" style={{ background: 'var(--gradient-primary)' }}>
              {creating ? 'Creating…' : 'Create User'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminManagement;
