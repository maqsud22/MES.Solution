import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import RequireAuth from '../auth/RequireAuth';
import DashboardPage from '../pages/DashboardPage';
import DebtsPage from '../pages/DebtsPage';
import DebtDetailPage from '../pages/DebtDetailPage';
import LoginPage from '../pages/LoginPage';
import ProductPackagesPage from '../pages/ProductPackagesPage';
import ProductsPage from '../pages/ProductsPage';
import ReportsPage from '../pages/ReportsPage';
import SaleDetailPage from '../pages/SaleDetailPage';
import SalesPage from '../pages/SalesPage';
import SettingsPage from '../pages/SettingsPage';
import StockInsPage from '../pages/StockInsPage';
import StoresPage from '../pages/StoresPage';
import RegisterPage from '../pages/RegisterPage';
import AppShell from '../pages/AppShell';

const AppRoutes: React.FC = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route element={<RequireAuth />}>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/product-packages" element={<ProductPackagesPage />} />
        <Route path="/stock-ins" element={<StockInsPage />} />
        <Route path="/stores" element={<StoresPage />} />
        <Route path="/sales" element={<SalesPage />} />
        <Route path="/sales/:id" element={<SaleDetailPage />} />
        <Route path="/debts" element={<DebtsPage />} />
        <Route path="/debts/:id" element={<DebtDetailPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default AppRoutes;
