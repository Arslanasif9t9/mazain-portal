import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

export type Fee = Tables<'fees'>;

export const useFees = () => {
  return useQuery({
    queryKey: ['fees'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('fees')
        .select('*, students(name, roll_no, department)')
        .order('month', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
};

export const useAddFee = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (fee: TablesInsert<'fees'>) => {
      const { data, error } = await supabase.from('fees').insert(fee).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fees'] }),
  });
};

export const useUpdateFee = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: TablesUpdate<'fees'> & { id: string }) => {
      const { error } = await supabase.from('fees').update(updates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fees'] }),
  });
};

export const useDeleteFee = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('fees').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fees'] }),
  });
};
