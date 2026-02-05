import React from 'react';
import Button from '../components/ui/Button';
import { useAuth } from '../auth/useAuth';

const SettingsPage: React.FC = () => {
  const { logout, role } = useAuth();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-xl font-semibold">Settings</h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Manage your session and preferences.</p>
        <div className="mt-4 text-sm">Current role: {role ?? 'Unknown'}</div>
        <div className="mt-6">
          <Button variant="danger" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
