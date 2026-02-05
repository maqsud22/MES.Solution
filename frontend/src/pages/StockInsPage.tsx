import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { getProducts } from '../features/products/api';
import { getProductPackages } from '../features/productPackages/api';
import { createStockIn, deleteStockIn, getStockIns, updateStockIn } from '../features/stockIns/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import { formatDate, formatCurrency } from '../lib/format';
import { getApiErrorMessage } from '../lib/utils';
import { ProductDto, ProductPackageDto, StockInDto } from '../types/api';

const schema = z.object({
  productId: z.string().min(1, 'Product is required'),
  productPackageId: z.string().min(1, 'Package is required'),
  quantity: z.coerce.number().min(0.01, 'Quantity must be positive'),
  costPrice: z.coerce.number().min(0, 'Cost price must be >= 0'),
  date: z.string().min(1, 'Date is required')
});

type FormValues = z.infer<typeof schema>;

const StockInsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<StockInDto | null>(null);
  const [search, setSearch] = React.useState('');

  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts
  });

  const { data: packages } = useQuery({
    queryKey: ['product-packages'],
    queryFn: getProductPackages
  });

  const { data, isLoading } = useQuery({
    queryKey: ['stock-ins'],
    queryFn: getStockIns
  });

  const form = useForm<FormValues>({ resolver: zodResolver(schema) });
  const selectedProduct = form.watch('productId');
  const filteredPackages = packages?.filter((pkg) => pkg.productId === selectedProduct) ?? [];

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      if (editing) {
        await updateStockIn(editing.id, values);
        return;
      }
      await createStockIn(values);
    },
    onSuccess: async () => {
      toast.success(editing ? 'Stock updated' : 'Stock added');
      await queryClient.invalidateQueries({ queryKey: ['stock-ins'] });
      setModalOpen(false);
      setEditing(null);
      form.reset();
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: deleteStockIn,
    onSuccess: async () => {
      toast.success('Stock entry deleted');
      await queryClient.invalidateQueries({ queryKey: ['stock-ins'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      productId: products?.[0]?.id ?? '',
      productPackageId: packages?.[0]?.id ?? '',
      quantity: 1,
      costPrice: 0,
      date: new Date().toISOString().slice(0, 10)
    });
    setModalOpen(true);
  };

  const openEdit = (item: StockInDto) => {
    setEditing(item);
    form.reset({
      productId: item.productId,
      productPackageId: item.productPackageId,
      quantity: item.quantity,
      costPrice: item.costPrice,
      date: item.date?.slice(0, 10)
    });
    setModalOpen(true);
  };

  const filtered = (data ?? []).filter((stock) =>
    (stock.productName ?? '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold">Stock In</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Track inventory incoming entries.</p>
        </div>
        <Button onClick={openCreate}>Add Stock</Button>
      </div>

      <Input placeholder="Search by product name" value={search} onChange={(e) => setSearch(e.target.value)} />

      {isLoading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState title="No stock entries" description="Record new stock entries." action={<Button onClick={openCreate}>Add stock</Button>} />
      ) : (
        <Table>
          <thead className="bg-slate-100 text-xs uppercase text-slate-500 dark:bg-slate-800">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Package</th>
              <th className="px-4 py-3">Quantity</th>
              <th className="px-4 py-3">Cost Price</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id} className="border-t border-slate-200 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{item.productName ?? products?.find((p) => p.id === item.productId)?.name ?? '-'}</td>
                <td className="px-4 py-3">{item.packageName ?? packages?.find((p) => p.id === item.productPackageId)?.name ?? '-'}</td>
                <td className="px-4 py-3">{item.quantity}</td>
                <td className="px-4 py-3">{formatCurrency(item.costPrice)}</td>
                <td className="px-4 py-3">{formatDate(item.date)}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" onClick={() => openEdit(item)}>
                      Edit
                    </Button>
                    <Button variant="danger" onClick={() => deleteMutation.mutate(item.id)}>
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
        title={editing ? 'Edit Stock Entry' : 'Add Stock Entry'}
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
          <Select label="Product" {...form.register('productId')} error={form.formState.errors.productId?.message}>
            <option value="">Select product</option>
            {products?.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </Select>
          <Select
            label="Package"
            {...form.register('productPackageId')}
            error={form.formState.errors.productPackageId?.message}
          >
            <option value="">Select package</option>
            {filteredPackages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.name}
              </option>
            ))}
          </Select>
          <Input
            label="Quantity"
            type="number"
            step="0.01"
            {...form.register('quantity')}
            error={form.formState.errors.quantity?.message}
          />
          <Input
            label="Cost price"
            type="number"
            step="0.01"
            {...form.register('costPrice')}
            error={form.formState.errors.costPrice?.message}
          />
          <Input label="Date" type="date" {...form.register('date')} error={form.formState.errors.date?.message} />
        </form>
      </Modal>
    </div>
  );
};

export default StockInsPage;
