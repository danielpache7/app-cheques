import React, { useState, useEffect } from 'react';
import { 
  Trash2, 
  Search, 
  AlertTriangle,
  FileText,
  DollarSign,
  Calendar,
  User,
  RefreshCw
} from 'lucide-react';
import { CheckRequest, Provider } from '../../types';
import { apiService } from '../../services/api';

const AnullableRequestsList: React.FC = () => {
  const [requests, setRequests] = useState<CheckRequest[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [anullingId, setAnullingId] = useState<number | null>(null);

  useEffect(() => {
    fetchAnullableRequests();
    fetchProviders();
  }, []);

  const fetchAnullableRequests = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching anullable check requests...');
      
      const response = await apiService.getAnullableCheckRequests();
      console.log('🔍 Anullable requests response:', response);
      
      setRequests(response.data || []);
    } catch (error) {
      console.error('Error fetching anullable requests:', error);
      setRequests([]);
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

  const handleAnularRequest = async (id: number, numeroSolicitud: string) => {
    if (window.confirm(`¿Estás seguro de que quieres anular la solicitud ${numeroSolicitud}?`)) {
      try {
        setAnullingId(id);
        console.log('🗑️ Anulando solicitud:', id);
        
        await apiService.cancelCheckRequest(id);
        
        console.log('✅ Solicitud anulada exitosamente');
        
        // Refresh the list
        fetchAnullableRequests();
        
        // Show success message
        alert(`✅ Solicitud ${numeroSolicitud} anulada exitosamente`);
      } catch (error) {
        console.error('💥 Error anulando solicitud:', error);
        alert('❌ Error al anular la solicitud. Por favor, inténtalo de nuevo.');
      } finally {
        setAnullingId(null);
      }
    }
  };

  const filteredRequests = requests.filter(request => {
    if (!request) return false;
    
    // Only show requests that logically should be anullable
    // Exclude "ChequeGenerado" and "Anulada" states
    if (request.estado === 'ChequeGenerado' || request.estado === 'Anulada') {
      return false;
    }
    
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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando solicitudes anulables...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Solicitudes Anulables</h2>
          <p className="text-gray-600 mt-1">Solicitudes que pueden ser anuladas</p>
        </div>
        <button
          onClick={fetchAnullableRequests}
          disabled={loading}
          className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Buscar por número de solicitud, proveedor o descripción..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Warning Alert */}
      {filteredRequests.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Atención - Solo Solicitudes Pendientes
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  Solo se muestran solicitudes en estado "Pendiente" que pueden ser anuladas de forma segura.
                  Las solicitudes con "Cheque Generado" no se muestran porque ya tienen un cheque emitido.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alert for no logical anullable requests */}
      {requests.length > 0 && filteredRequests.length === 0 && !loading && !searchTerm && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                Sin Solicitudes Anulables
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>
                  El sistema encontró {requests.length} solicitudes técnicamente anulables, 
                  pero todas tienen "Cheque Generado" o ya están "Anuladas". 
                  Solo las solicitudes "Pendientes" se consideran seguras para anular.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.map((request) => (
          <div key={request.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4 flex-1">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-red-600" />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{request.numeroSolicitud}</h3>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      {request.estado}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">Proveedor:</span>
                      <span className="font-medium text-gray-900">{getProviderName(request.proveedorId)}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">Monto:</span>
                      <span className="font-medium text-gray-900">${request.monto.toLocaleString()}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">Fecha:</span>
                      <span className="font-medium text-gray-900">
                        {new Date(request.fechaSolicitud).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {request.descripcion && (
                    <div className="mt-3">
                      <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                        {request.descripcion}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={() => handleAnularRequest(request.id, request.numeroSolicitud)}
                disabled={anullingId === request.id}
                className="ml-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50"
              >
                {anullingId === request.id ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Anulando...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Anular</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredRequests.length === 0 && !loading && (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm 
              ? 'No se encontraron solicitudes anulables' 
              : 'No hay solicitudes anulables'}
          </h3>
          <p className="text-gray-600 mb-4">
            {searchTerm 
              ? 'No hay solicitudes anulables que coincidan con tu búsqueda.' 
              : 'Todas las solicitudes están en un estado que no permite anulación.'}
          </p>
        </div>
      )}

      {/* Summary */}
      {filteredRequests.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumen</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {filteredRequests.length}
              </div>
              <div className="text-sm text-gray-600">Solicitudes Anulables</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                ${filteredRequests.reduce((sum, r) => sum + r.monto, 0).toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Monto Total</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {new Set(filteredRequests.map(r => r.proveedorId)).size}
              </div>
              <div className="text-sm text-gray-600">Proveedores Únicos</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnullableRequestsList;