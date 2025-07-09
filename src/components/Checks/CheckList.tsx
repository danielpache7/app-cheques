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
import { Check, Provider } from '../../types';
import { apiService } from '../../services/api';

const CheckList: React.FC = () => {
  const [checks, setChecks] = useState<Check[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    proveedorId: '',
    estado: '',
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
      console.log('💳 Fetching checks...');
      
      // Since there's no specific checks endpoint, we'll simulate with mock data
      // In a real implementation, this would call apiService.getChecks()
      
      setChecks([
        {
          id: 1,
          numeroCheque: 'CHQ-2024-001',
          solicitudId: 1,
          proveedorId: 1,
          monto: 15000.00,
          fechaEmision: '2024-01-17T09:00:00Z',
          estado: 'Emitido',
          fechaCreacion: '2024-01-17T09:00:00Z',
          fechaModificacion: null
        },
        {
          id: 2,
          numeroCheque: 'CHQ-2024-002',
          solicitudId: 2,
          proveedorId: 2,
          monto: 8500.00,
          fechaEmision: '2024-01-18T11:30:00Z',
          estado: 'Cobrado',
          fechaCreacion: '2024-01-18T11:30:00Z',
          fechaModificacion: '2024-01-20T14:15:00Z'
        },
        {
          id: 3,
          numeroCheque: 'CHQ-2024-003',
          solicitudId: 3,
          proveedorId: 1,
          monto: 22000.00,
          fechaEmision: '2024-01-19T16:45:00Z',
          estado: 'Emitido',
          fechaCreacion: '2024-01-19T16:45:00Z',
          fechaModificacion: null
        }
      ]);
      setUsingMockData(true);
    } catch (error) {
      console.error('Error fetching checks:', error);
      setChecks([]);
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

  const getProviderName = (proveedorId: number) => {
    const provider = providers.find(p => p.id === proveedorId);
    return provider ? provider.nombre : `Proveedor ${proveedorId}`;
  };

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'Emitido':
        return 'bg-blue-100 text-blue-800';
      case 'Cobrado':
        return 'bg-green-100 text-green-800';
      case 'Anulado':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (estado: string) => {
    switch (estado) {
      case 'Emitido':
        return <Clock className="w-3 h-3 mr-1" />;
      case 'Cobrado':
        return <CheckCircle className="w-3 h-3 mr-1" />;
      case 'Anulado':
        return <XCircle className="w-3 h-3 mr-1" />;
      default:
        return <Clock className="w-3 h-3 mr-1" />;
    }
  };

  const handleViewCheck = (check: Check) => {
    // Simulate opening check details
    alert(`Ver detalles del cheque ${check.numeroCheque}`);
  };

  const handleDownloadCheck = (check: Check) => {
    // Simulate downloading check
    alert(`Descargar cheque ${check.numeroCheque}`);
  };

  const filteredChecks = checks.filter(check => {
    if (!check) return false;
    
    const providerName = getProviderName(check.proveedorId);
    const searchLower = searchTerm.toLowerCase();
    
    const matchesSearch = (
      check.numeroCheque.toLowerCase().includes(searchLower) ||
      providerName.toLowerCase().includes(searchLower)
    );

    const matchesProvider = !filters.proveedorId || check.proveedorId.toString() === filters.proveedorId;
    const matchesStatus = !filters.estado || check.estado === filters.estado;
    
    let matchesDateRange = true;
    if (filters.fechaInicio || filters.fechaFin) {
      const checkDate = new Date(check.fechaEmision);
      if (filters.fechaInicio) {
        matchesDateRange = matchesDateRange && checkDate >= new Date(filters.fechaInicio);
      }
      if (filters.fechaFin) {
        matchesDateRange = matchesDateRange && checkDate <= new Date(filters.fechaFin);
      }
    }

    let matchesAmount = true;
    if (filters.montoMinimo) {
      matchesAmount = matchesAmount && check.monto >= parseFloat(filters.montoMinimo);
    }
    if (filters.montoMaximo) {
      matchesAmount = matchesAmount && check.monto <= parseFloat(filters.montoMaximo);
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
            onChange={(e) => setFilters(prev => ({ ...prev, estado: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Todos los estados</option>
            <option value="Emitido">Emitido</option>
            <option value="Cobrado">Cobrado</option>
            <option value="Anulado">Anulado</option>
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
        {filteredChecks.map((check) => (
          <div key={check.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{check.numeroCheque}</h3>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(check.estado)}`}>
                    {getStatusIcon(check.estado)}
                    {check.estado}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleViewCheck(check)}
                  className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                  title="Ver detalles"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDownloadCheck(check)}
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
                <span className="text-sm font-medium text-gray-900">{getProviderName(check.proveedorId)}</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Monto:</span>
                <span className="text-sm font-medium text-gray-900">${check.monto.toLocaleString()}</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Fecha Emisión:</span>
                <span className="text-sm font-medium text-gray-900">
                  {new Date(check.fechaEmision).toLocaleDateString()}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Solicitud:</span>
                <span className="text-sm font-medium text-gray-900">SOL-{check.solicitudId}</span>
              </div>
            </div>

            <div className="text-xs text-gray-500 pt-3 border-t border-gray-200">
              <p>Creado: {new Date(check.fechaCreacion).toLocaleDateString()}</p>
              {check.fechaModificacion && (
                <p>Modificado: {new Date(check.fechaModificacion).toLocaleDateString()}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredChecks.length === 0 && !loading && (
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
              {filteredChecks.length}
            </div>
            <div className="text-sm text-gray-600">Total Cheques</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {filteredChecks.filter(c => c.estado === 'Cobrado').length}
            </div>
            <div className="text-sm text-gray-600">Cobrados</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {filteredChecks.filter(c => c.estado === 'Emitido').length}
            </div>
            <div className="text-sm text-gray-600">Pendientes</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              ${filteredChecks.reduce((sum, c) => sum + c.monto, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Monto Total</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckList;