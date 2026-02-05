import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { getDebts, payDebt } from '../features/debts/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import Badge from '../components/ui/Badge';
import { formatCurrency } from '../lib/format';
import { getApiErrorMessage } from '../lib/utils';

const schema = z.object({
  debtId: z.string().min(1, 'Debt is required'),
  amount: z.coerce.number().min(0.01, 'Amount must be positive')
});

type FormValues = z.infer<typeof schema>;

const DebtsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = React.useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['debts'],
    queryFn: getDebts
  });

  const form = useForm<FormValues>({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: payDebt,
    onSuccess: async () => {
      toast.success('Payment recorded');
      await queryClient.invalidateQueries({ queryKey: ['debts'] });
      setModalOpen(false);
      form.reset();
    },
    onError: (error) => toast.error(getApiErrorMessage(error))
  });

  const openPay = () => {
    form.reset({ debtId: data?.[0]?.id ?? '', amount: 0 });
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold">Debts</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Track unpaid sales and payments.</p>
        </div>
        <Button onClick={openPay}>Record Payment</Button>
      </div>

      {isLoading ? (
        <Spinner />
      ) : (data ?? []).length === 0 ? (
        <EmptyState title="No debts" description="All sales are paid." />
      ) : (
        <Table>
          <thead className="bg-slate-100 text-xs uppercase text-slate-500 dark:bg-slate-800">
            <tr>
              <th className="px-4 py-3">Sale ID</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Paid</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((debt) => (
              <tr key={debt.id} className="border-t border-slate-200 dark:border-slate-800">
                <td className="px-4 py-3 font-medium">{debt.saleId}</td>
                <td className="px-4 py-3">{formatCurrency(debt.total)}</td>
                <td className="px-4 py-3">{formatCurrency(debt.paid)}</td>
                <td className="px-4 py-3">
                  <Badge variant={debt.isClosed ? 'success' : 'warning'}>
                    {debt.isClosed ? 'Closed' : 'Open'}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link to={`/debts/${debt.id}`} className="text-sm font-medium text-brand-600">
                    View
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
        title="Record payment"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={form.handleSubmit((values) => mutation.mutate(values))} disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving...' : 'Submit'}
            </Button>
          </>
        }
      >
        <form className="space-y-4">
          <Select label="Debt" {...form.register('debtId')} error={form.formState.errors.debtId?.message}>
            <option value="">Select debt</option>
            {data?.map((debt) => (
              <option key={debt.id} value={debt.id}>
                {debt.saleId}
              </option>
            ))}
          </Select>
          <Input
            label="Amount"
            type="number"
            step="0.01"
            {...form.register('amount')}
            error={form.formState.errors.amount?.message}
          />
        </form>
      </Modal>
    </div>
  );
};

export default DebtsPage;
