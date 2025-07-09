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
        return 'Panel Principal';
      case 'concepts':
        return 'Conceptos de Pago';
      case 'providers':
        return 'Proveedores';
      case 'requests':
        return 'Solicitudes de Cheques';
      case 'checks':
        return 'Cheques';
      case 'accounting':
        return 'Asientos Contables';
      case 'search':
        return 'Búsqueda';
      case 'users':
        return 'Usuarios';
      default:
        return 'Panel Principal';
    }
  };

  const getTabSubtitle = (tab: string) => {
    switch (tab) {
      case 'dashboard':
        return 'Vista general de métricas del sistema y actividad reciente';
      case 'concepts':
        return 'Administra conceptos de pago y categorías para solicitudes de cheques';
      case 'providers':
        return 'Administra información de proveedores y cuentas';
      case 'requests':
        return 'Maneja solicitudes de cheques y aprobaciones';
      case 'checks':
        return 'Ver y administrar cheques generados';
      case 'accounting':
        return 'Revisar y publicar asientos contables';
      case 'search':
        return 'Buscar cheques y transacciones';
      case 'users':
        return 'Administrar cuentas de usuarios y permisos';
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
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Solicitudes de Cheques</h3>
              <p className="text-gray-600">Esta sección manejará las solicitudes de cheques y aprobaciones.</p>
            </div>
          </div>
        );
      case 'checks':
        return (
          <div className="p-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Administración de Cheques</h3>
              <p className="text-gray-600">Esta sección verá y administrará los cheques generados.</p>
            </div>
          </div>
        );
      case 'accounting':
        return (
          <div className="p-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Asientos Contables</h3>
              <p className="text-gray-600">Esta sección revisará y publicará asientos contables.</p>
            </div>
          </div>
        );
      case 'search':
        return (
          <div className="p-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Búsqueda y Reportes</h3>
              <p className="text-gray-600">Esta sección proporcionará funcionalidad de búsqueda y reportes.</p>
            </div>
          </div>
        );
      case 'users':
        return (
          <div className="p-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Administración de Usuarios</h3>
              <p className="text-gray-600">Esta sección administrará cuentas de usuarios y permisos.</p>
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