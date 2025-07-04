import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Login from './components/Auth/Login';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import Dashboard from './components/Dashboard/Dashboard';
import ProviderList from './components/Providers/ProviderList';
import ConceptList from './components/Concepts/ConceptList';

const AppContent: React.FC = () => {
  const { isAuthenticated, loading } = useApp();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  const getTabTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard':
        return 'Dashboard';
      case 'concepts':
        return 'Payment Concepts';
      case 'providers':
        return 'Providers';
      case 'requests':
        return 'Check Requests';
      case 'checks':
        return 'Checks';
      case 'accounting':
        return 'Accounting Entries';
      case 'search':
        return 'Search';
      case 'users':
        return 'Users';
      default:
        return 'Dashboard';
    }
  };

  const getTabSubtitle = (tab: string) => {
    switch (tab) {
      case 'dashboard':
        return 'Overview of system metrics and recent activity';
      case 'concepts':
        return 'Manage payment concepts and categories for check requests';
      case 'providers':
        return 'Manage provider information and accounts';
      case 'requests':
        return 'Handle check requests and approvals';
      case 'checks':
        return 'View and manage generated checks';
      case 'accounting':
        return 'Review and post accounting entries';
      case 'search':
        return 'Search checks and transactions';
      case 'users':
        return 'Manage user accounts and permissions';
      default:
        return '';
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'concepts':
        return <ConceptList />;
      case 'providers':
        return <ProviderList />;
      case 'requests':
        return (
          <div className="p-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Check Requests</h3>
              <p className="text-gray-600">This section will handle check requests and approvals.</p>
            </div>
          </div>
        );
      case 'checks':
        return (
          <div className="p-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Checks Management</h3>
              <p className="text-gray-600">This section will view and manage generated checks.</p>
            </div>
          </div>
        );
      case 'accounting':
        return (
          <div className="p-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Accounting Entries</h3>
              <p className="text-gray-600">This section will review and post accounting entries.</p>
            </div>
          </div>
        );
      case 'search':
        return (
          <div className="p-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Search & Reports</h3>
              <p className="text-gray-600">This section will provide search functionality and reports.</p>
            </div>
          </div>
        );
      case 'users':
        return (
          <div className="p-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">User Management</h3>
              <p className="text-gray-600">This section will manage user accounts and permissions.</p>
            </div>
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title={getTabTitle(activeTab)} 
          subtitle={getTabSubtitle(activeTab)} 
        />
        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;