import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { createStore, deleteStore, getStores, updateStore } from '../features/stores/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import { getApiErrorMessage } from '../lib/utils';
import { StoreDto } from '../types/api';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().optional(),
  isActive: z.enum(['true', 'false'])
});

type FormValues = z.infer<typeof schema>;

const StoresPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<StoreDto | null>(null);
  const [search, setSearch] = React.useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['stores'],
    queryFn: getStores
  });

  const form = useForm<FormValues>({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = { ...values, isActive: values.isActive === 'true' };
      if (editing) {
        await updateStore(editing.id, payload);
        return;
      }
      await createStore(payload);
    },
    onSuccess: async () => {
      toast.success(editing ? 'Store updated' : 'Store created');
      await queryClient.invalidateQueries({ queryKey: ['stores'] });
      setModalOpen(false);
      setEditing(null);
      form.reset();
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: deleteStore,
    onSuccess: async () => {
      toast.success('Store deleted');
      await queryClient.invalidateQueries({ queryKey: ['stores'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: '', phone: '', isActive: 'true' });
    setModalOpen(true);
  };

  const openEdit = (store: StoreDto) => {
    setEditing(store);
    form.reset({
      name: store.name,
      phone: store.phone ?? '',
      isActive: store.isActive ? 'true' : 'false'
    });
    setModalOpen(true);
  };

  const filtered = (data ?? []).filter((store) =>
    store.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold">Stores</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage store partners.</p>
        </div>
        <Button onClick={openCreate}>New Store</Button>
      </div>

      <Input placeholder="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />

      {isLoading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState title="No stores" description="Add your first store location." action={<Button onClick={openCreate}>Add store</Button>} />
      ) : (
        <Table>
          <thead className="bg-slate-100 text-xs uppercase text-slate-500 dark:bg-slate-800">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((store) => (
              <tr key={store.id} className="border-t border-slate-200 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{store.name}</td>
                <td className="px-4 py-3">{store.phone ?? '-'}</td>
                <td className="px-4 py-3">
                  <Badge variant={store.isActive ? 'success' : 'warning'}>
                    {store.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" onClick={() => openEdit(store)}>
                      Edit
                    </Button>
                    <Button variant="danger" onClick={() => deleteMutation.mutate(store.id)}>
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Store' : 'Create Store'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={form.handleSubmit((values) => mutation.mutate(values))} disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </>
        }
      >
        <form className="space-y-4">
          <Input label="Name" {...form.register('name')} error={form.formState.errors.name?.message} />
          <Input label="Phone" {...form.register('phone')} error={form.formState.errors.phone?.message} />
          <Select label="Status" {...form.register('isActive')}>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </Select>
        </form>
      </Modal>
    </div>
  );
};

export default StoresPage;
