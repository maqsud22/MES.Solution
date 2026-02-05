import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDailyReport } from '../features/reports/api';
import { formatCurrency } from '../lib/format';
import Skeleton from '../components/ui/Skeleton';

const DashboardPage: React.FC = () => {
  const today = new Date().toISOString().slice(0, 10);
  const { data, isLoading } = useQuery({
    queryKey: ['reports', 'daily', today],
    queryFn: () => getDailyReport(today)
  });

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-semibold">Daily Overview</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Quick snapshot of today’s sales performance.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[
          { label: 'Total Sales', value: formatCurrency(data?.totalSales) },
          { label: 'Cash Sales', value: formatCurrency(data?.cashSales) },
          { label: 'Debt Sales', value: formatCurrency(data?.debtSales) },
          { label: 'Partial Sales', value: formatCurrency(data?.partialSales) },
          { label: 'Debt Payments', value: formatCurrency(data?.debtPayments) },
          { label: 'Sale Count', value: data?.saleCount ?? '-' }
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
            {isLoading ? (
              <Skeleton className="mt-3 h-6 w-28" />
            ) : (
              <p className="mt-3 text-2xl font-semibold">{card.value}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;
