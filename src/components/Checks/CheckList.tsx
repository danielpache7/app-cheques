import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  CreditCard, 
  CheckCircle, 
  XCircle, 
  Clock,
  DollarSign,
  Calendar,
  User,
  FileText,
  Download,
  Eye
} from 'lucide-react';
import { SolicitudChequeDto, Provider, PaginatedResponse } from '../../types';
import { apiService } from '../../services/api';

const CheckList: React.FC = () => {
  const [solicitudes, setSolicitudes] = useState<SolicitudChequeDto[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    proveedorId: '',
    estado: '' as 'Pendiente' | 'Anulada' | 'ChequeGenerado' | '',
    fechaInicio: '',
    fechaFin: '',
    montoMinimo: '',
    montoMaximo: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [usingMockData, setUsingMockData] = useState(false);

  useEffect(() => {
    fetchChecks();
    fetchProviders();
  }, [currentPage, filters]);

  const fetchChecks = async () => {
    try {
      setLoading(true);
      const filterParams = {
        proveedorId: filters.proveedorId ? parseInt(filters.proveedorId) : undefined,
        estado: filters.estado || undefined,
        fechaInicio: filters.fechaInicio || undefined,
        fechaFin: filters.fechaFin || undefined,
        montoMinimo: filters.montoMinimo ? parseFloat(filters.montoMinimo) : undefined,
        montoMaximo: filters.montoMaximo ? parseFloat(filters.montoMaximo) : undefined,
      };
      
      const response = await apiService.getChecks(currentPage, 10, filterParams);
      setSolicitudes(response.data || []);
      setTotalPages(response.totalPages || 1);
      setUsingMockData(false);
    } catch (error) {
      console.error('Error fetching checks:', error);
      setSolicitudes([]);
      setUsingMockData(true);
    } finally {
      setLoading(false);
    }
  };

  const fetchProviders = async () => {
    try {
      const response = await apiService.getProviders(1, 100, '', true);
      setProviders(response.data || []);
    } catch (error) {
      console.error('Error fetching providers:', error);
    }
  };

  const getProviderName = (solicitud: SolicitudChequeDto) => {
    if (solicitud.proveedor) {
      return solicitud.proveedor.nombre;
    }
    if (solicitud.proveedorNombre) {
      return solicitud.proveedorNombre;
    }
    const provider = providers.find(p => p.id === solicitud.proveedorId);
    return provider ? provider.nombre : `Proveedor ${solicitud.proveedorId}`;
  };

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'Pendiente':
        return 'bg-yellow-100 text-yellow-800';
      case 'Anulada':
        return 'bg-red-100 text-red-800';
      case 'ChequeGenerado':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (estado: string) => {
    switch (estado) {
      case 'Pendiente':
        return <Clock className="w-3 h-3 mr-1" />;
      case 'Anulada':
        return <XCircle className="w-3 h-3 mr-1" />;
      case 'ChequeGenerado':
        return <CheckCircle className="w-3 h-3 mr-1" />;
      default:
        return <Clock className="w-3 h-3 mr-1" />;
    }
  };

  const getStatusText = (estado: string) => {
    switch (estado) {
      case 'Pendiente':
        return 'Pendiente';
      case 'Anulada':
        return 'Anulada';
      case 'ChequeGenerado':
        return 'Cheque Generado';
      default:
        return 'Desconocido';
    }
  };

  const handleViewCheck = (solicitud: SolicitudChequeDto) => {
    // Simulate opening check details
    alert(`Ver detalles del cheque ${solicitud.numeroCheque || 'Sin número'}`);
  };

  const handleDownloadCheck = (solicitud: SolicitudChequeDto) => {
    // Simulate downloading check
    alert(`Descargar cheque ${solicitud.numeroCheque || 'Sin número'}`);
  };

  const filteredSolicitudes = solicitudes.filter(solicitud => {
    if (!solicitud) return false;
    
    const providerName = getProviderName(solicitud);
    const searchLower = searchTerm.toLowerCase();
    
    const matchesSearch = (
      (solicitud.numeroCheque && solicitud.numeroCheque.toLowerCase().includes(searchLower)) ||
      providerName.toLowerCase().includes(searchLower)
    );

    const matchesProvider = !filters.proveedorId || solicitud.proveedorId.toString() === filters.proveedorId;
    
    // Direct string comparison
    const matchesStatus = !filters.estado || solicitud.estado === filters.estado;
    
    let matchesDateRange = true;
    if (filters.fechaInicio || filters.fechaFin) {
      // Use fechaGeneracionCheque if available, otherwise fechaRegistro
      const checkDate = new Date(solicitud.fechaGeneracionCheque || solicitud.fechaRegistro);
      if (filters.fechaInicio) {
        matchesDateRange = matchesDateRange && checkDate >= new Date(filters.fechaInicio);
      }
      if (filters.fechaFin) {
        matchesDateRange = matchesDateRange && checkDate <= new Date(filters.fechaFin);
      }
    }

    let matchesAmount = true;
    if (filters.montoMinimo) {
      matchesAmount = matchesAmount && solicitud.monto >= parseFloat(filters.montoMinimo);
    }
    if (filters.montoMaximo) {
      matchesAmount = matchesAmount && solicitud.monto <= parseFloat(filters.montoMaximo);
    }

    return matchesSearch && matchesProvider && matchesStatus && matchesDateRange && matchesAmount;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando cheques...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Demo Mode Alert */}
      {usingMockData && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <CheckCircle className="h-5 w-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                Modo Demo Activo
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>Mostrando datos de ejemplo de cheques generados para demostración.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Cheques Generados</h2>
          <p className="text-gray-600 mt-1">Administra y consulta los cheques emitidos</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 space-y-4">
        <div className="flex items-center space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar por número de cheque o proveedor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Advanced Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <select
            value={filters.proveedorId}
            onChange={(e) => setFilters(prev => ({ ...prev, proveedorId: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Todos los proveedores</option>
            {providers.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.nombre}
              </option>
            ))}
          </select>

          <select
            value={filters.estado}
            onChange={(e) => setFilters(prev => ({ ...prev, estado: e.target.value as 'Pendiente' | 'Anulada' | 'ChequeGenerado' | '' }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Todos los estados</option>
            <option value="Pendiente">Pendiente</option>
            <option value="Anulada">Anulada</option>
            <option value="ChequeGenerado">Cheque Generado</option>
          </select>

          <input
            type="date"
            value={filters.fechaInicio}
            onChange={(e) => setFilters(prev => ({ ...prev, fechaInicio: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Fecha inicio"
          />

          <input
            type="date"
            value={filters.fechaFin}
            onChange={(e) => setFilters(prev => ({ ...prev, fechaFin: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Fecha fin"
          />

          <input
            type="number"
            value={filters.montoMinimo}
            onChange={(e) => setFilters(prev => ({ ...prev, montoMinimo: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Monto mínimo"
            step="0.01"
          />

          <input
            type="number"
            value={filters.montoMaximo}
            onChange={(e) => setFilters(prev => ({ ...prev, montoMaximo: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Monto máximo"
            step="0.01"
          />
        </div>
      </div>

      {/* Checks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredSolicitudes.map((solicitud) => (
          <div key={solicitud.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{solicitud.numeroCheque || 'Sin número'}</h3>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(solicitud.estado)}`}>
                    {getStatusIcon(solicitud.estado)}
                    {getStatusText(solicitud.estado)}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleViewCheck(solicitud)}
                  className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                  title="Ver detalles"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDownloadCheck(solicitud)}
                  className="p-1 text-green-600 hover:text-green-800 transition-colors"
                  title="Descargar"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="space-y-3 mb-4">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Proveedor:</span>
                <span className="text-sm font-medium text-gray-900">{getProviderName(solicitud)}</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Monto:</span>
                <span className="text-sm font-medium text-gray-900">${solicitud.monto.toLocaleString()}</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Fecha Generación:</span>
                <span className="text-sm font-medium text-gray-900">
                  {solicitud.fechaGeneracionCheque 
                    ? new Date(solicitud.fechaGeneracionCheque).toLocaleDateString()
                    : 'No generado'}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Solicitud:</span>
                <span className="text-sm font-medium text-gray-900">SOL-{solicitud.id}</span>
              </div>

              {solicitud.concepto && (
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Concepto:</span>
                  <span className="text-sm font-medium text-gray-900">{solicitud.concepto.descripcion}</span>
                </div>
              )}

              {solicitud.descripcion && (
                <div className="flex items-start space-x-2">
                  <FileText className="w-4 h-4 text-gray-400 mt-0.5" />
                  <span className="text-sm text-gray-600">Descripción:</span>
                  <span className="text-sm font-medium text-gray-900">{solicitud.descripcion}</span>
                </div>
              )}
            </div>

            <div className="text-xs text-gray-500 pt-3 border-t border-gray-200">
              <p>Registrado: {new Date(solicitud.fechaRegistro).toLocaleDateString()}</p>
              {solicitud.fechaModificacion && (
                <p>Modificado: {new Date(solicitud.fechaModificacion).toLocaleDateString()}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredSolicitudes.length === 0 && !loading && (
        <div className="text-center py-12">
          <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron cheques</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || Object.values(filters).some(f => f) 
              ? 'No hay cheques que coincidan con tus criterios de búsqueda.' 
              : 'Los cheques aparecerán aquí cuando se generen desde las solicitudes.'}
          </p>
        </div>
      )}

      {/* Summary Stats */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumen</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {filteredSolicitudes.length}
            </div>
            <div className="text-sm text-gray-600">Total Cheques</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {filteredSolicitudes.filter(s => s.estado === 3).length}
            </div>
            <div className="text-sm text-gray-600">Generados</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {filteredSolicitudes.filter(s => s.estado === 2).length}
            </div>
            <div className="text-sm text-gray-600">Anulados</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              ${filteredSolicitudes.reduce((sum, s) => sum + s.monto, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Monto Total</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckList;