import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import Button from '../components/ui/Button';
import { classNames } from '../lib/utils';

const navItems = [
  { label: 'Dashboard', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'Product Packages', to: '/product-packages' },
  { label: 'Stock In', to: '/stock-ins' },
  { label: 'Stores', to: '/stores' },
  { label: 'Sales', to: '/sales' },
  { label: 'Debts', to: '/debts' },
  { label: 'Reports', to: '/reports' }
];

const AppShell: React.FC = () => {
  const { logout, role } = useAuth();
  const [darkMode, setDarkMode] = React.useState(() =>
    document.documentElement.classList.contains('dark')
  );

  const toggleTheme = () => {
    document.documentElement.classList.toggle('dark');
    setDarkMode(document.documentElement.classList.contains('dark'));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="flex">
        <aside className="min-h-screen w-64 border-r border-slate-200 bg-white px-6 py-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase text-brand-500">MES Admin</p>
            <h1 className="text-xl font-bold">Operations</h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Role: {role ?? 'User'}</p>
          </div>
          <nav className="space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  classNames(
                    'flex items-center rounded-lg px-3 py-2 text-sm font-medium',
                    isActive
                      ? 'bg-brand-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  )
                }
                end={item.to === '/'}
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                classNames(
                  'flex items-center rounded-lg px-3 py-2 text-sm font-medium',
                  isActive
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                )
              }
            >
              Settings
            </NavLink>
          </nav>
        </aside>
        <div className="flex-1">
          <header className="flex items-center justify-between border-b border-slate-200 bg-white px-8 py-4 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h2 className="text-lg font-semibold">MES Dashboard</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Production and sales overview</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" onClick={toggleTheme}>
                {darkMode ? 'Light' : 'Dark'} mode
              </Button>
              <Button variant="secondary" onClick={logout}>
                Logout
              </Button>
            </div>
          </header>
          <main className="px-8 py-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export default AppShell;
