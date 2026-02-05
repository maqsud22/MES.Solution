import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { createProduct, deleteProduct, getProducts, updateProduct } from '../features/products/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import { formatDate, formatCurrency } from '../lib/format';
import { getApiErrorMessage } from '../lib/utils';
import { ProductDto } from '../types/api';
import { UNIT_TYPES } from '../lib/constants';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  unitType: z.enum(UNIT_TYPES),
  defaultSellPrice: z.coerce.number().min(0, 'Price must be positive')
});

type FormValues = z.infer<typeof schema>;

const ProductsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ProductDto | null>(null);
  const [search, setSearch] = React.useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts
  });

  const form = useForm<FormValues>({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      if (editing) {
        await updateProduct(editing.id, values);
        return;
      }
      await createProduct(values);
    },
    onSuccess: async () => {
      toast.success(editing ? 'Product updated' : 'Product created');
      await queryClient.invalidateQueries({ queryKey: ['products'] });
      setModalOpen(false);
      setEditing(null);
      form.reset();
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: async () => {
      toast.success('Product deleted');
      await queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: '', unitType: 'Piece', defaultSellPrice: 0 });
    setModalOpen(true);
  };

  const openEdit = (product: ProductDto) => {
    setEditing(product);
    form.reset({
      name: product.name,
      unitType: product.unitType,
      defaultSellPrice: product.defaultSellPrice
    });
    setModalOpen(true);
  };

  const filtered = (data ?? []).filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold">Products</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage products and unit prices.</p>
        </div>
        <Button onClick={openCreate}>New Product</Button>
      </div>

      <Input placeholder="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />

      {isLoading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState title="No products" description="Create your first product to get started." action={<Button onClick={openCreate}>Add product</Button>} />
      ) : (
        <Table>
          <thead className="bg-slate-100 text-xs uppercase text-slate-500 dark:bg-slate-800">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Unit</th>
              <th className="px-4 py-3">Default Price</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr key={product.id} className="border-t border-slate-200 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{product.name}</td>
                <td className="px-4 py-3">{product.unitType}</td>
                <td className="px-4 py-3">{formatCurrency(product.defaultSellPrice)}</td>
                <td className="px-4 py-3">{formatDate(product.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" onClick={() => openEdit(product)}>
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => deleteMutation.mutate(product.id)}
                      disabled={deleteMutation.isPending}
                    >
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
        title={editing ? 'Edit Product' : 'Create Product'}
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
          <Select label="Unit type" {...form.register('unitType')} error={form.formState.errors.unitType?.message}>
            {UNIT_TYPES.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </Select>
          <Input
            label="Default sell price"
            type="number"
            step="0.01"
            {...form.register('defaultSellPrice')}
            error={form.formState.errors.defaultSellPrice?.message}
          />
        </form>
      </Modal>
    </div>
  );
};

export default ProductsPage;
