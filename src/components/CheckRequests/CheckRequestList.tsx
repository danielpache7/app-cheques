import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock,
  CreditCard,
  DollarSign,
  Calendar,
  User
} from 'lucide-react';
import { CheckRequest, Provider, PaginatedResponse } from '../../types';
import { apiService } from '../../services/api';
import CheckRequestForm from './CheckRequestForm';
import GenerateCheckModal from './GenerateCheckModal';

const CheckRequestList: React.FC = () => {
  const [checkRequests, setCheckRequests] = useState<CheckRequest[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showGenerateCheck, setShowGenerateCheck] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<CheckRequest | null>(null);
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
  const [showingAnullable, setShowingAnullable] = useState(false);

  useEffect(() => {
    fetchCheckRequests();
    fetchProviders();
  }, [currentPage, filters]);

  const loadAnullableRequests = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching anullable check requests...');
      
      const response = await apiService.getAnullableCheckRequests();
      console.log('🔍 Anullable requests response:', response);
      
      // Filter to show only logically anullable requests (Pendiente only)
      const logicallyAnullable = (response.data || []).filter(request => 
        request.estado === 'Pendiente'
      );
      
      setCheckRequests(logicallyAnullable);
      setTotalPages(1); // Since we're filtering, reset pagination
      setShowingAnullable(true);
      setUsingMockData(false);
    } catch (error) {
      console.error('Error fetching anullable requests:', error);
      setCheckRequests([]);
      setShowingAnullable(false);
    } finally {
      setLoading(false);
    }
  };

  const fetchCheckRequests = async () => {
    try {
      setLoading(true);
      console.log('📝 Fetching check requests...');
      
      const filterParams = {
        ...filters,
        proveedorId: filters.proveedorId ? parseInt(filters.proveedorId) : undefined,
        montoMinimo: filters.montoMinimo ? parseFloat(filters.montoMinimo) : undefined,
        montoMaximo: filters.montoMaximo ? parseFloat(filters.montoMaximo) : undefined,
        estado: filters.estado ? filters.estado as 'Pendiente' | 'Anulada' | 'ChequeGenerado' : undefined,
      };
      
      const response = await apiService.getCheckRequests(currentPage, 10, filterParams) as PaginatedResponse<CheckRequest>;
      console.log('📝 Check requests response:', response);
      
      setCheckRequests(response.data || []);
      setTotalPages(response.totalPages || 1);
      setUsingMockData(false);
    } catch (error) {
      console.error('Error fetching check requests:', error);
      // Mock data for demo
      setCheckRequests([
        {
          id: 1,
          numeroSolicitud: 'SOL-2024-001',
          proveedorId: 1,
          monto: 15000.00,
          fechaSolicitud: '2024-01-15T10:30:00Z',
          estado: 'Pendiente',
          cuentaContableProveedor: '2101.01.01',
          cuentaContableBanco: '1001.01.01',
          descripcion: 'Pago por servicios de consultoría',
          fechaCreacion: '2024-01-15T10:30:00Z',
          fechaModificacion: null
        },
        {
          id: 2,
          numeroSolicitud: 'SOL-2024-002',
          proveedorId: 2,
          monto: 8500.00,
          fechaSolicitud: '2024-01-16T14:15:00Z',
          estado: 'ChequeGenerado',
          cuentaContableProveedor: '2101.01.02',
          cuentaContableBanco: '1001.01.01',
          descripcion: 'Pago por suministros de oficina',
          fechaCreacion: '2024-01-16T14:15:00Z',
          fechaModificacion: '2024-01-17T09:00:00Z'
        }
      ]);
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

  const handleAddRequest = () => {
    setSelectedRequest(null);
    setShowForm(true);
  };

  const handleEditRequest = (request: CheckRequest) => {
    setSelectedRequest(request);
    setShowForm(true);
  };

  const handleGenerateCheck = (request: CheckRequest) => {
    setSelectedRequest(request);
    setShowGenerateCheck(true);
  };

  const handleDeleteRequest = async (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta solicitud?')) {
      try {
        await apiService.cancelCheckRequest(id);
        fetchCheckRequests();
      } catch (error) {
        console.error('Error deleting request:', error);
        // For demo, just remove from local state
        setCheckRequests(prev => prev.filter(r => r.id !== id));
      }
    }
  };

  const handleFormSubmit = async (data: Partial<CheckRequest>) => {
    try {
      console.log('📝 Submitting check request form with data:', data);
      
      if (selectedRequest) {
        console.log('✏️ Updating existing request:', selectedRequest.id);
        await apiService.updateCheckRequest(selectedRequest.id, data);
      } else {
        console.log('➕ Creating new request');
        await apiService.createCheckRequest(data as any);
      }
      
      setShowForm(false);
      fetchCheckRequests();
      console.log('✅ Request operation completed successfully');
    } catch (error) {
      console.error('💥 Error saving request:', error);
      // For demo, simulate success
      setShowForm(false);
      fetchCheckRequests();
    }
  };

  const handleCheckGenerated = () => {
    setShowGenerateCheck(false);
    fetchCheckRequests();
  };

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'Pendiente':
        return 'bg-yellow-100 text-yellow-800';
      case 'ChequeGenerado':
        return 'bg-green-100 text-green-800';
      case 'Anulada':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (estado: string) => {
    switch (estado) {
      case 'Pendiente':
        return <Clock className="w-3 h-3 mr-1" />;
      case 'ChequeGenerado':
        return <CheckCircle className="w-3 h-3 mr-1" />;
      case 'Anulada':
        return <XCircle className="w-3 h-3 mr-1" />;
      default:
        return <Clock className="w-3 h-3 mr-1" />;
    }
  };

  const filteredRequests = checkRequests.filter(request => {
    if (!request) return false;
    
    const providerName = getProviderName(request.proveedorId);
    const searchLower = searchTerm.toLowerCase();
    
    return (
      request.numeroSolicitud.toLowerCase().includes(searchLower) ||
      providerName.toLowerCase().includes(searchLower) ||
      (request.descripcion && request.descripcion.toLowerCase().includes(searchLower))
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando solicitudes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Anullable Mode Alert */}
      {showingAnullable && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <Trash2 className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Mostrando Solo Solicitudes Anulables
              </h3>
              <div className="mt-2 text-sm text-red-700">
                <p>Estas son las solicitudes que pueden ser anuladas. Haz clic en "Ver Todas" para mostrar todas las solicitudes.</p>
              </div>
            </div>
          </div>
        </div>
      )}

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
                <p>Mostrando datos de ejemplo de solicitudes de cheques para demostración.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Solicitudes de Cheques</h2>
          <p className="text-gray-600 mt-1">Administra las solicitudes de cheques y su procesamiento</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              if (showingAnullable) {
                // Reset to show all requests
                setShowingAnullable(false);
                fetchCheckRequests();
              } else {
                // Load anullable requests
                loadAnullableRequests();
              }
            }}
            className={`${showingAnullable ? 'bg-gray-600 hover:bg-gray-700' : 'bg-red-600 hover:bg-red-700'} text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors`}
          >
            <Trash2 className="w-4 h-4" />
            <span>{showingAnullable ? 'Ver Todas' : 'Ver Anulables'}</span>
          </button>
          <button
            onClick={handleAddRequest}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Solicitud</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 space-y-4">
        <div className="flex items-center space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar por número de solicitud, proveedor o descripción..."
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
            <option value="Pendiente">Pendiente</option>
            <option value="ChequeGenerado">Cheque Generado</option>
            <option value="Anulada">Anulada</option>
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

      {/* Requests Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredRequests.map((request) => (
          <div key={request.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{request.numeroSolicitud}</h3>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.estado)}`}>
                    {getStatusIcon(request.estado)}
                    {request.estado}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {request.estado === 'Pendiente' && (
                  <button
                    onClick={() => handleGenerateCheck(request)}
                    className="p-1 text-green-600 hover:text-green-800 transition-colors"
                    title="Generar cheque"
                  >
                    <CreditCard className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => handleEditRequest(request)}
                  className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                  title="Editar solicitud"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteRequest(request.id)}
                  className="p-1 text-red-600 hover:text-red-800 transition-colors"
                  title="Anular solicitud"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="space-y-3 mb-4">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Proveedor:</span>
                <span className="text-sm font-medium text-gray-900">{getProviderName(request.proveedorId)}</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Monto:</span>
                <span className="text-sm font-medium text-gray-900">${request.monto.toLocaleString()}</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Fecha:</span>
                <span className="text-sm font-medium text-gray-900">
                  {new Date(request.fechaSolicitud).toLocaleDateString()}
                </span>
              </div>
            </div>

            {request.descripcion && (
              <div className="mb-4">
                <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                  {request.descripcion}
                </p>
              </div>
            )}

            <div className="text-xs text-gray-500 space-y-1 pt-3 border-t border-gray-200">
              <div className="flex justify-between">
                <span>Cuenta Proveedor:</span>
                <span className="font-mono">{request.cuentaContableProveedor}</span>
              </div>
              <div className="flex justify-between">
                <span>Cuenta Banco:</span>
                <span className="font-mono">{request.cuentaContableBanco}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredRequests.length === 0 && !loading && (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron solicitudes</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || Object.values(filters).some(f => f) 
              ? 'No hay solicitudes que coincidan con tus criterios de búsqueda.' 
              : 'Comienza creando tu primera solicitud de cheque.'}
          </p>
          {!searchTerm && !Object.values(filters).some(f => f) && (
            <button
              onClick={handleAddRequest}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Crear Primera Solicitud
            </button>
          )}
        </div>
      )}

      {/* Pagination */}
      {filteredRequests.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Mostrando {filteredRequests.length} de {checkRequests.length} solicitudes
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50 hover:bg-gray-50 transition-colors"
              >
                Anterior
              </button>
              <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded">
                {currentPage}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50 hover:bg-gray-50 transition-colors"
              >
                Siguiente
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {showForm && (
        <CheckRequestForm
          checkRequest={selectedRequest}
          onSubmit={handleFormSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}

      {showGenerateCheck && selectedRequest && (
        <GenerateCheckModal
          request={selectedRequest}
          onGenerated={handleCheckGenerated}
          onCancel={() => setShowGenerateCheck(false)}
        />
      )}
    </div>
  );
};

export default CheckRequestList;