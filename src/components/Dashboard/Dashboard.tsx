import React, { useState, useEffect, useCallback } from "react";
import {
  DollarSign,
  FileText,
  Users,
  CreditCard,
  Clock,
  CheckCircle,
} from "lucide-react";
import { apiService } from "../../services/api";
import { DashboardStats } from "../../types";
import ApiError from "../Common/ApiError";
import { ApiError as ApiErrorClass } from "../../utils/apiErrors";

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | Error | ApiErrorClass | null>(
    null
  );

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.getDashboardStats();

      if (response && response.data) {
        setStats(response.data);
      } else {
        setStats({
          totalProveedores: 0,
          totalSolicitudesPendientes: 0,
          totalChequesGenerados: 0,
          totalSolicitudesAnuladas: 0,
          montoTotalPendiente: 0,
          montoTotalGenerado: 0,
          asientosContablesPendientes: 0,
          asientosContablesEnviados: 0,
          conceptosPagoActivos: 0,
        });
      }
    } catch (error) {
      setStats({
        totalProveedores: 0,
        totalSolicitudesPendientes: 0,
        totalChequesGenerados: 0,
        totalSolicitudesAnuladas: 0,
        montoTotalPendiente: 0,
        montoTotalGenerado: 0,
        asientosContablesPendientes: 0,
        asientosContablesEnviados: 0,
        conceptosPagoActivos: 0,
      });

      setError(error instanceof Error ? error : new Error("Error desconocido"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const statCards = [
    {
      title: "Total de Proveedores",
      value: stats?.totalProveedores || 0,
      icon: Users,
      color: "bg-blue-500",
      change: "Activos en el sistema",
    },
    {
      title: "Solicitudes Pendientes",
      value: stats?.totalSolicitudesPendientes || 0,
      icon: FileText,
      color: "bg-amber-500",
      change: "Por procesar",
    },
    {
      title: "Cheques Generados",
      value: stats?.totalChequesGenerados || 0,
      icon: CreditCard,
      color: "bg-emerald-500",
      change: "Completados",
    },
    {
      title: "Solicitudes Anuladas",
      value: stats?.totalSolicitudesAnuladas || 0,
      icon: FileText,
      color: "bg-red-500",
      change: "Canceladas",
    },
    {
      title: "Monto Pendiente",
      value: `$${(stats?.montoTotalPendiente || 0).toLocaleString()}`,
      icon: DollarSign,
      color: "bg-orange-500",
      change: "Por procesar",
    },
    {
      title: "Monto Generado",
      value: `$${(stats?.montoTotalGenerado || 0).toLocaleString()}`,
      icon: DollarSign,
      color: "bg-green-500",
      change: "En cheques",
    },
    {
      title: "Asientos Pendientes",
      value: stats?.asientosContablesPendientes || 0,
      icon: Clock,
      color: "bg-yellow-500",
      change: "Por enviar",
    },
    {
      title: "Asientos Enviados",
      value: stats?.asientosContablesEnviados || 0,
      icon: CheckCircle,
      color: "bg-teal-500",
      change: "Procesados",
    },
    {
      title: "Conceptos Activos",
      value: stats?.conceptosPagoActivos || 0,
      icon: FileText,
      color: "bg-indigo-500",
      change: "Disponibles",
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando datos del panel...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <ApiError
          error={error}
          onRetry={fetchStats}
          title="Error al cargar datos del dashboard"
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Sistema de Gestión de Cheques</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {card.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {card.value}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">{card.change}</p>
                </div>
                <div className={`${card.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Resumen de Solicitudes
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-amber-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Pendientes</p>
                  <p className="text-sm text-gray-500">Por procesar</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-amber-600">
                  {stats?.totalSolicitudesPendientes || 0}
                </p>
                <p className="text-sm text-gray-500">solicitudes</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Generadas</p>
                  <p className="text-sm text-gray-500">Cheques emitidos</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-emerald-600">
                  {stats?.totalChequesGenerados || 0}
                </p>
                <p className="text-sm text-gray-500">cheques</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <FileText className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Anuladas</p>
                  <p className="text-sm text-gray-500">Canceladas</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-red-600">
                  {stats?.totalSolicitudesAnuladas || 0}
                </p>
                <p className="text-sm text-gray-500">solicitudes</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Resumen Financiero
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Monto Pendiente</p>
                  <p className="text-sm text-gray-500">Por procesar</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-orange-600">
                  ${(stats?.montoTotalPendiente || 0).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Monto Generado</p>
                  <p className="text-sm text-gray-500">En cheques</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-green-600">
                  ${(stats?.montoTotalGenerado || 0).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Total General</p>
                  <p className="text-sm text-gray-500">Pendiente + Generado</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-blue-600">
                  $
                  {(
                    (stats?.montoTotalPendiente || 0) +
                    (stats?.montoTotalGenerado || 0)
                  ).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Acciones Rápidas
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center space-x-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors group">
            <FileText className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform" />
            <span className="font-medium text-blue-600">
              Nueva Solicitud de Cheque
            </span>
          </button>
          <button className="flex items-center space-x-3 p-4 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors group">
            <CreditCard className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform" />
            <span className="font-medium text-emerald-600">Generar Cheque</span>
          </button>
          <button className="flex items-center space-x-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors group">
            <Users className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform" />
            <span className="font-medium text-purple-600">
              Agregar Proveedor
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
