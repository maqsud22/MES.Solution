import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getProducts } from '../features/products/api';
import {
  getDailyReport,
  getMonthlyReport,
  getProductReport,
  getStockReport
} from '../features/reports/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import Spinner from '../components/ui/Spinner';
import Skeleton from '../components/ui/Skeleton';
import { formatCurrency } from '../lib/format';

const ReportsPage: React.FC = () => {
  const [dailyDate, setDailyDate] = React.useState(() => new Date().toISOString().slice(0, 10));
  const [monthlyDate, setMonthlyDate] = React.useState(() => new Date().toISOString().slice(0, 10));
  const [productId, setProductId] = React.useState('');

  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts
  });

  const dailyQuery = useQuery({
    queryKey: ['reports', 'daily', dailyDate],
    queryFn: () => getDailyReport(dailyDate)
  });

  const monthlyQuery = useQuery({
    queryKey: ['reports', 'monthly', monthlyDate],
    queryFn: () => getMonthlyReport(monthlyDate)
  });

  const stockQuery = useQuery({
    queryKey: ['reports', 'stock'],
    queryFn: getStockReport
  });

  const productQuery = useQuery({
    queryKey: ['reports', 'product', productId],
    queryFn: () => getProductReport(productId),
    enabled: Boolean(productId)
  });

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold">Daily Report</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Sales summary per day.</p>
          </div>
          <Input type="date" value={dailyDate} onChange={(e) => setDailyDate(e.target.value)} />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: 'Total Sales', value: dailyQuery.data?.totalSales },
            { label: 'Cash Sales', value: dailyQuery.data?.cashSales },
            { label: 'Debt Sales', value: dailyQuery.data?.debtSales },
            { label: 'Partial Sales', value: dailyQuery.data?.partialSales },
            { label: 'Debt Payments', value: dailyQuery.data?.debtPayments },
            { label: 'Sales Count', value: dailyQuery.data?.saleCount }
          ].map((card) => (
            <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
              {dailyQuery.isLoading ? (
                <Skeleton className="mt-3 h-6 w-24" />
              ) : (
                <p className="mt-3 text-xl font-semibold">
                  {typeof card.value === 'number' ? formatCurrency(card.value) : card.value ?? '-'}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold">Monthly Report</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Aggregate monthly sales data.</p>
          </div>
          <Input type="date" value={monthlyDate} onChange={(e) => setMonthlyDate(e.target.value)} />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: 'Total Sales', value: monthlyQuery.data?.totalSales },
            { label: 'Cash Sales', value: monthlyQuery.data?.cashSales },
            { label: 'Debt Sales', value: monthlyQuery.data?.debtSales },
            { label: 'Partial Sales', value: monthlyQuery.data?.partialSales },
            { label: 'Debt Payments', value: monthlyQuery.data?.debtPayments },
            { label: 'Sales Count', value: monthlyQuery.data?.saleCount }
          ].map((card) => (
            <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
              {monthlyQuery.isLoading ? (
                <Skeleton className="mt-3 h-6 w-24" />
              ) : (
                <p className="mt-3 text-xl font-semibold">
                  {typeof card.value === 'number' ? formatCurrency(card.value) : card.value ?? '-'}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h3 className="text-xl font-semibold">Stock Report</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Inventory summary by product.</p>
        </div>
        {stockQuery.isLoading ? (
          <Spinner />
        ) : (
          <Table>
            <thead className="bg-slate-100 text-xs uppercase text-slate-500 dark:bg-slate-800">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Incoming</th>
                <th className="px-4 py-3">Sold</th>
                <th className="px-4 py-3">In Stock</th>
              </tr>
            </thead>
            <tbody>
              {(stockQuery.data ?? []).map((row) => (
                <tr key={row.productId} className="border-t border-slate-200 dark:border-slate-800">
                  <td className="px-4 py-3 font-medium">{row.productName}</td>
                  <td className="px-4 py-3">{row.incomingBaseQty}</td>
                  <td className="px-4 py-3">{row.soldBaseQty}</td>
                  <td className="px-4 py-3">{row.inStockBaseQty}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold">Product Report</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Analyze sales for a product.</p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={productId} onChange={(e) => setProductId(e.target.value)}>
              <option value="">Select product</option>
              {products?.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </Select>
            <Button onClick={() => productQuery.refetch()} disabled={!productId}>
              Refresh
            </Button>
          </div>
        </div>
        {productQuery.isLoading ? (
          <Spinner />
        ) : productQuery.data ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <p className="text-lg font-semibold">{productQuery.data.productName}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Total sold qty</p>
                <p className="text-xl font-semibold">{productQuery.data.totalSoldQty}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Total revenue</p>
                <p className="text-xl font-semibold">{formatCurrency(productQuery.data.totalRevenue)}</p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">Select a product to see stats.</p>
        )}
      </section>
    </div>
  );
};

export default ReportsPage;
