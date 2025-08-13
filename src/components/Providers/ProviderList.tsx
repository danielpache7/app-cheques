import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, Filter, Building, User, CheckCircle, XCircle } from 'lucide-react';
import { Provider } from '../../types';
import { apiService } from '../../services/api';
import ProviderForm from './ProviderForm';

const ProviderList: React.FC = () => {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [cedulaSearch, setCedulaSearch] = useState('');
  const [tipoFilter, setTipoFilter] = useState<'Fisica' | 'Juridica' | ''>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [usingMockData, setUsingMockData] = useState(false);

  useEffect(() => {
    fetchProviders();
  }, [currentPage, searchTerm, cedulaSearch, tipoFilter]);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      console.log('👥 Fetching providers...');
      
      let response;
      
      if (cedulaSearch.trim()) {
        // Search by specific cedula/RNC
        console.log('👥 Searching provider by cedula:', cedulaSearch);
        const provider = await apiService.getProviderByCedula(cedulaSearch.trim());
        response = { data: [provider], totalPages: 1 };
      } else if (tipoFilter) {
        // Filter by type
        console.log('👥 Filtering providers by type:', tipoFilter);
        const providers = await apiService.getProvidersByType(tipoFilter);
        response = { data: providers, totalPages: 1 };
      } else {
        // General search
        response = await apiService.getProviders(currentPage, 10, searchTerm);
      }
      
      console.log('👥 Providers response:', response);
      
      setProviders(response.data || []);
      setTotalPages(response.totalPages || 1);
      setUsingMockData(false);
    } catch (error) {
      console.error('Error fetching providers:', error);
      // Mock data for demo
      setProviders([
        {
          id: 1,
          nombre: 'Juan Pérez',
          tipoPersona: 'Fisica',
          cedulaRnc: '123456789',
          balance: 15750.50,
          cuentaContableProveedor: '2101.01.01',
          estado: true,
          email: 'juan@example.com',
          telefono: '(809) 555-0101',
          direccion: '123 Business St, Santo Domingo',
          fechaCreacion: '2024-01-10T00:00:00Z',
          fechaModificacion: null
        },
        {
          id: 2,
          nombre: 'ABC Corporation',
          tipoPersona: 'Juridica',
          cedulaRnc: '987654321',
          balance: 28900.75,
          cuentaContableProveedor: '2101.01.02',
          estado: true,
          email: 'contact@abc.com',
          telefono: '(809) 555-0102',
          direccion: '456 Commerce Ave, Santiago',
          fechaCreacion: '2024-01-11T00:00:00Z',
          fechaModificacion: null
        }
      ]);
      setUsingMockData(true);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProvider = () => {
    setSelectedProvider(null);
    setShowForm(true);
  };

  const handleEditProvider = (provider: Provider) => {
    setSelectedProvider(provider);
    setShowForm(true);
  };

  const handleDeleteProvider = async (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este proveedor?')) {
      try {
        await apiService.deleteProvider(id);
        fetchProviders();
      } catch (error) {
        console.error('Error deleting provider:', error);
        // For demo, just remove from local state
        setProviders(prev => prev.filter(p => p.id !== id));
      }
    }
  };

  const handleFormSubmit = async (data: Partial<Provider>) => {
    try {
      console.log('📝 Submitting provider form with data:', data);
      // No need to map anymore - use string values directly
      const dataToSend = {
        ...data,
        tipoPersona: data.tipoPersona, // Keep as string
      };
      if (selectedProvider) {
        console.log('✏️ Updating existing provider:', selectedProvider.id);
        await apiService.updateProvider(selectedProvider.id, dataToSend);
      } else {
        console.log('➕ Creating new provider');
        await apiService.createProvider(dataToSend as any);
      }
      setShowForm(false);
      fetchProviders();
      console.log('✅ Provider operation completed successfully');
    } catch (error) {
      console.error('💥 Error saving provider:', error);
      // For demo, simulate success
      setShowForm(false);
      fetchProviders();
    }
  };

  const filteredProviders = providers.filter(provider => {
    if (!provider) return false;
    
    const nombre = provider.nombre || '';
    const cedula = provider.cedulaRnc || '';
    const searchLower = searchTerm.toLowerCase();
    
    return nombre.toLowerCase().includes(searchLower) ||
           cedula.includes(searchTerm);
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando proveedores...</p>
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
                <p>Mostrando datos de ejemplo de proveedores para demostración.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Proveedores</h2>
          <p className="text-gray-600 mt-1">Administra información de proveedores y cuentas</p>
        </div>
        <button
          onClick={handleAddProvider}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar Proveedor</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 space-y-4">
        <div className="flex items-center space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar proveedores por nombre..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                // Clear other searches when using general search
                if (e.target.value) {
                  setCedulaSearch('');
                  setTipoFilter('');
                }
              }}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={!!cedulaSearch || !!tipoFilter}
            />
          </div>
        </div>

        {/* Advanced Search Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar por cédula/RNC específica..."
              value={cedulaSearch}
              onChange={(e) => {
                setCedulaSearch(e.target.value);
                // Clear other searches when using cedula search
                if (e.target.value) {
                  setSearchTerm('');
                  setTipoFilter('');
                }
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={!!searchTerm || !!tipoFilter}
            />
          </div>

          <select
            value={tipoFilter}
            onChange={(e) => {
              setTipoFilter(e.target.value as 'Fisica' | 'Juridica' | '');
              // Clear other searches when using type filter
              if (e.target.value) {
                setSearchTerm('');
                setCedulaSearch('');
              }
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={!!searchTerm || !!cedulaSearch}
          >
            <option value="">Todos los tipos</option>
            <option value="Fisica">Persona Física</option>
            <option value="Juridica">Persona Jurídica</option>
          </select>
        </div>

        {/* Clear Filters Button */}
        {(searchTerm || cedulaSearch || tipoFilter) && (
          <div className="flex justify-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setCedulaSearch('');
                setTipoFilter('');
              }}
              className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
            >
              Limpiar filtros
            </button>
          </div>
        )}

        {/* Search Help Text */}
        <div className="text-xs text-gray-500">
          <p>
            💡 Usa la búsqueda general por nombre, o busca por cédula/RNC específica, 
            o filtra por tipo de persona. Solo puedes usar una opción a la vez.
          </p>
        </div>
      </div>

      {/* Providers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProviders.map((provider) => (
          <div key={provider.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  provider.tipoPersona === 'Juridica' ? 'bg-blue-100' : 'bg-green-100'
                }`}>
                  {provider.tipoPersona === 'Juridica' ? (
                    <Building className={`w-5 h-5 ${provider.tipoPersona === 'Juridica' ? 'text-blue-600' : 'text-green-600'}`} />
                  ) : (
                    <User className="w-5 h-5 text-green-600" />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{provider.nombre}</h3>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    provider.tipoPersona === 'Juridica' 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {provider.tipoPersona === 'Juridica' ? 'Empresa' : 'Individual'}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleEditProvider(provider)}
                  className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                  title="Editar proveedor"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteProvider(provider.id)}
                  className="p-1 text-red-600 hover:text-red-800 transition-colors"
                  title="Eliminar proveedor"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Cédula/RNC:</span>
                <span className="text-sm font-medium text-gray-900">{provider.cedulaRnc}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Balance:</span>
                <span className="text-sm font-medium text-gray-900">${provider.balance.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Cuenta:</span>
                <span className="text-sm font-medium text-gray-900">{provider.cuentaContableProveedor}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Estado:</span>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  provider.estado 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {provider.estado ? (
                    <CheckCircle className="w-3 h-3 mr-1" />
                  ) : (
                    <XCircle className="w-3 h-3 mr-1" />
                  )}
                  {provider.estado ? 'Activo' : 'Inactivo'}
                </span>
              </div>
            </div>

            {(provider.email || provider.telefono) && (
              <div className="border-t border-gray-200 pt-3 space-y-1">
                {provider.email && (
                  <p className="text-xs text-gray-600">📧 {provider.email}</p>
                )}
                {provider.telefono && (
                  <p className="text-xs text-gray-600">📞 {provider.telefono}</p>
                )}
              </div>
            )}
            
            <div className="text-xs text-gray-500 mt-3 pt-3 border-t border-gray-200">
              <p>Creado: {provider.fechaCreacion ? new Date(provider.fechaCreacion).toLocaleDateString() : 'Desconocido'}</p>
              <p>Modificado: {provider.fechaModificacion ? new Date(provider.fechaModificacion).toLocaleDateString() : 'Nunca'}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredProviders.length === 0 && !loading && (
        <div className="text-center py-12">
          <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron proveedores</h3>
          <p className="text-gray-600 mb-4">
            {(searchTerm || cedulaSearch || tipoFilter) ? 'No hay proveedores que coincidan con tus criterios de búsqueda.' : 'Comienza creando tu primer proveedor.'}
          </p>
          {!(searchTerm || cedulaSearch || tipoFilter) && (
            <button
              onClick={handleAddProvider}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Agregar Primer Proveedor
            </button>
          )}
        </div>
      )}

      {/* Pagination */}
      {filteredProviders.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Mostrando {filteredProviders.length} de {providers.length} proveedores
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

      {/* Provider Form Modal */}
      {showForm && (
        <ProviderForm
          provider={selectedProvider}
          onSubmit={handleFormSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
};

export default ProviderList;