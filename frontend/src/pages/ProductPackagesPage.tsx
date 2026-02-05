import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { getProducts } from '../features/products/api';
import {
  createProductPackage,
  deleteProductPackage,
  getProductPackages,
  updateProductPackage
} from '../features/productPackages/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import { getApiErrorMessage } from '../lib/utils';
import { ProductDto, ProductPackageDto } from '../types/api';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  multiplier: z.coerce.number().min(1, 'Multiplier must be >= 1'),
  productId: z.string().min(1, 'Product is required')
});

type FormValues = z.infer<typeof schema>;

const ProductPackagesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ProductPackageDto | null>(null);
  const [search, setSearch] = React.useState('');

  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts
  });

  const { data, isLoading } = useQuery({
    queryKey: ['product-packages'],
    queryFn: getProductPackages
  });

  const form = useForm<FormValues>({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      if (editing) {
        await updateProductPackage(editing.id, values);
        return;
      }
      await createProductPackage(values);
    },
    onSuccess: async () => {
      toast.success(editing ? 'Package updated' : 'Package created');
      await queryClient.invalidateQueries({ queryKey: ['product-packages'] });
      setModalOpen(false);
      setEditing(null);
      form.reset();
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProductPackage,
    onSuccess: async () => {
      toast.success('Package deleted');
      await queryClient.invalidateQueries({ queryKey: ['product-packages'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: '', multiplier: 1, productId: products?.[0]?.id ?? '' });
    setModalOpen(true);
  };

  const openEdit = (item: ProductPackageDto) => {
    setEditing(item);
    form.reset({
      name: item.name,
      multiplier: item.multiplier,
      productId: item.productId
    });
    setModalOpen(true);
  };

  const filtered = (data ?? []).filter((pkg) =>
    pkg.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold">Product Packages</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Define product packaging sizes.</p>
        </div>
        <Button onClick={openCreate}>New Package</Button>
      </div>

      <Input placeholder="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />

      {isLoading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState title="No packages" description="Add packaging options for products." action={<Button onClick={openCreate}>Add package</Button>} />
      ) : (
        <Table>
          <thead className="bg-slate-100 text-xs uppercase text-slate-500 dark:bg-slate-800">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Multiplier</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((pkg) => (
              <tr key={pkg.id} className="border-t border-slate-200 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{pkg.name}</td>
                <td className="px-4 py-3">{pkg.multiplier}</td>
                <td className="px-4 py-3">{pkg.productName ?? products?.find((p) => p.id === pkg.productId)?.name ?? '-'}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" onClick={() => openEdit(pkg)}>
                      Edit
                    </Button>
                    <Button variant="danger" onClick={() => deleteMutation.mutate(pkg.id)}>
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
        title={editing ? 'Edit Package' : 'Create Package'}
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
          <Input
            label="Multiplier"
            type="number"
            {...form.register('multiplier')}
            error={form.formState.errors.multiplier?.message}
          />
          <Select label="Product" {...form.register('productId')} error={form.formState.errors.productId?.message}>
            <option value="">Select product</option>
            {products?.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </Select>
        </form>
      </Modal>
    </div>
  );
};

export default ProductPackagesPage;
