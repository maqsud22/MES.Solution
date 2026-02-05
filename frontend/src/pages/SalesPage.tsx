import React from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { getProducts } from '../features/products/api';
import { getProductPackages } from '../features/productPackages/api';
import { getSales, createSale } from '../features/sales/api';
import { getStores } from '../features/stores/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import { formatCurrency, formatDateTime } from '../lib/format';
import { getApiErrorMessage } from '../lib/utils';
import { SaleResultDto } from '../types/api';
import { PAYMENT_TYPES } from '../lib/constants';

const lineSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  productPackageId: z.string().min(1, 'Package is required'),
  quantity: z.coerce.number().min(0.01, 'Quantity must be positive'),
  unitPrice: z.coerce.number().min(0, 'Unit price must be >= 0')
});

const schema = z
  .object({
    storeId: z.string().min(1, 'Store is required'),
    paymentType: z.enum(PAYMENT_TYPES),
    paidAmount: z.coerce.number().optional(),
    lines: z.array(lineSchema).min(1, 'Add at least one line')
  })
  .superRefine((values, ctx) => {
    if (values.paymentType === 'Partial' && (!values.paidAmount || values.paidAmount <= 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['paidAmount'],
        message: 'Paid amount is required for partial payments'
      });
    }
  });

type FormValues = z.infer<typeof schema>;

const SalesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [summary, setSummary] = React.useState<SaleResultDto | null>(null);

  const { data: stores } = useQuery({
    queryKey: ['stores'],
    queryFn: getStores
  });

  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts
  });

  const { data: packages } = useQuery({
    queryKey: ['product-packages'],
    queryFn: getProductPackages
  });

  const { data, isLoading } = useQuery({
    queryKey: ['sales'],
    queryFn: getSales
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      storeId: '',
      paymentType: 'Cash',
      paidAmount: undefined,
      lines: [{ productId: '', productPackageId: '', quantity: 1, unitPrice: 0 }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'lines'
  });

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = {
        storeId: values.storeId,
        paymentType: values.paymentType,
        paidAmount: values.paymentType === 'Partial' ? values.paidAmount ?? 0 : undefined,
        lines: values.lines
      };
      return createSale(payload);
    },
    onSuccess: async (result) => {
      toast.success('Sale created');
      setSummary(result);
      await queryClient.invalidateQueries({ queryKey: ['sales'] });
      form.reset();
      setModalOpen(false);
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });

  const openCreate = () => {
    form.reset({
      storeId: stores?.[0]?.id ?? '',
      paymentType: 'Cash',
      paidAmount: undefined,
      lines: [{ productId: products?.[0]?.id ?? '', productPackageId: packages?.[0]?.id ?? '', quantity: 1, unitPrice: 0 }]
    });
    setModalOpen(true);
  };

  const paymentType = form.watch('paymentType');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold">Sales</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Record and review sales orders.</p>
        </div>
        <Button onClick={openCreate}>New Sale</Button>
      </div>

      {isLoading ? (
        <Spinner />
      ) : (data ?? []).length === 0 ? (
        <EmptyState title="No sales" description="Create your first sale." action={<Button onClick={openCreate}>Add sale</Button>} />
      ) : (
        <Table>
          <thead className="bg-slate-100 text-xs uppercase text-slate-500 dark:bg-slate-800">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Store</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((sale) => (
              <tr key={sale.id} className="border-t border-slate-200 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{sale.id}</td>
                <td className="px-4 py-3">{sale.storeName ?? stores?.find((s) => s.id === sale.storeId)?.name ?? '-'}</td>
                <td className="px-4 py-3">{sale.paymentType}</td>
                <td className="px-4 py-3">{formatCurrency(sale.totalAmount)}</td>
                <td className="px-4 py-3">{formatDateTime(sale.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <Link to={`/sales/${sale.id}`} className="text-sm font-medium text-brand-600">
                    View details
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Sale"
        maxWidth="max-w-3xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={form.handleSubmit((values) => mutation.mutate(values))} disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving...' : 'Create Sale'}
            </Button>
          </>
        }
      >
        <form className="space-y-4">
          <Select label="Store" {...form.register('storeId')} error={form.formState.errors.storeId?.message}>
            <option value="">Select store</option>
            {stores?.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </Select>
          <Select label="Payment Type" {...form.register('paymentType')}>
            {PAYMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </Select>
          {paymentType === 'Partial' && (
            <Input
              label="Paid Amount"
              type="number"
              step="0.01"
              {...form.register('paidAmount')}
              error={form.formState.errors.paidAmount?.message}
            />
          )}

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">Sale lines</h4>
              <Button
                type="button"
                variant="ghost"
                onClick={() => append({ productId: '', productPackageId: '', quantity: 1, unitPrice: 0 })}
              >
                Add line
              </Button>
            </div>
            {fields.map((field, index) => {
              const productId = form.watch(`lines.${index}.productId`);
              const availablePackages = packages?.filter((pkg) => pkg.productId === productId) ?? [];
              return (
                <div key={field.id} className="grid gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="grid gap-3 md:grid-cols-2">
                    <Select
                      label="Product"
                      {...form.register(`lines.${index}.productId`)}
                      error={form.formState.errors.lines?.[index]?.productId?.message}
                    >
                      <option value="">Select product</option>
                      {products?.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name}
                        </option>
                      ))}
                    </Select>
                    <Select
                      label="Package"
                      {...form.register(`lines.${index}.productPackageId`)}
                      error={form.formState.errors.lines?.[index]?.productPackageId?.message}
                    >
                      <option value="">Select package</option>
                      {availablePackages.map((pkg) => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <Input
                      label="Quantity"
                      type="number"
                      step="0.01"
                      {...form.register(`lines.${index}.quantity`)}
                      error={form.formState.errors.lines?.[index]?.quantity?.message}
                    />
                    <Input
                      label="Unit Price"
                      type="number"
                      step="0.01"
                      {...form.register(`lines.${index}.unitPrice`)}
                      error={form.formState.errors.lines?.[index]?.unitPrice?.message}
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button type="button" variant="danger" onClick={() => remove(index)}>
                      Remove line
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </form>
      </Modal>

      <Modal
        open={summary !== null}
        onClose={() => setSummary(null)}
        title="Sale summary"
        footer={
          <Button variant="secondary" onClick={() => setSummary(null)}>
            Close
          </Button>
        }
      >
        {summary && (
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <p>Sale ID: {summary.saleId}</p>
            <p>Total amount: {formatCurrency(summary.totalAmount)}</p>
            <p>Paid amount: {formatCurrency(summary.paidAmount)}</p>
            <p>Debt amount: {formatCurrency(summary.debtAmount)}</p>
            {summary.message && <p>{summary.message}</p>}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default SalesPage;
