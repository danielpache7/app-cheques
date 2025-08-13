import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Calculator, 
  CheckCircle, 
  XCircle, 
  Clock,
  DollarSign,
  Calendar,
  FileText,
  Send,
  Eye
} from 'lucide-react';
import { AccountingEntry } from '../../types';
import { apiService } from '../../services/api';
import GenerateAccountingEntryModal from './GenerateAccountingEntryModal';

const AccountingList: React.FC = () => {
  const [entries, setEntries] = useState<AccountingEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    estado: '',
    año: '',
    mes: '',
    fechaInicio: '',
    fechaFin: '',
    fechaEspecifica: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [usingMockData, setUsingMockData] = useState(false);

  useEffect(() => {
    fetchEntries();
  }, [currentPage, filters]);

  const fetchEntries = async () => {
    try {
      setLoading(true);
      console.log('📊 Fetching accounting entries...');
      
      let response;
      if (filters.fechaEspecifica) {
        // Use specific date endpoint
        response = await apiService.getAccountingEntriesByDate(filters.fechaEspecifica);
        // Convert to expected format
        response = { data: response, totalPages: 1 };
      } else {
        // Use general endpoint with filters
        response = await apiService.getAccountingEntries(currentPage, 10, filters);
      }
      
      console.log('📊 Accounting entries response:', response);
      
      setEntries(response.data || []);
      setTotalPages(response.totalPages || 1);
      setUsingMockData(false);
    } catch (error) {
      console.error('Error fetching accounting entries:', error);
      // Mock data for demo
      setEntries([
        {
          id: 1,
          numeroAsiento: 'ASI-2024-001',
          fecha: '2024-01-15',
          descripcion: 'Asiento contable por pago de cheque CHQ-2024-001',
          montoTotal: 15000.00,
          detalles: [
            {
              id: 1,
              codigoCuenta: '2101.01.01',
              nombreCuenta: 'Cuentas por Pagar - Proveedores',
              montoDebito: 15000.00,
              montoCredito: 0,
              descripcion: 'Pago a proveedor'
            },
            {
              id: 2,
              codigoCuenta: '1001.01.01',
              nombreCuenta: 'Banco - Cuenta Corriente',
              montoDebito: 0,
              montoCredito: 15000.00,
              descripcion: 'Salida de efectivo'
            }
          ],
          estado: 'PorEnviar',
          año: 2024,
          mes: 1,
          fechaCreacion: '2024-01-15T10:00:00Z',
          fechaModificacion: null
        },
        {
          id: 2,
          numeroAsiento: 'ASI-2024-002',
          fecha: '2024-01-18',
          descripcion: 'Asiento contable por pago de cheque CHQ-2024-002',
          montoTotal: 8500.00,
          detalles: [
            {
              id: 3,
              codigoCuenta: '2101.01.02',
              nombreCuenta: 'Cuentas por Pagar - Proveedores',
              montoDebito: 8500.00,
              montoCredito: 0,
              descripcion: 'Pago a proveedor'
            },
            {
              id: 4,
              codigoCuenta: '1001.01.01',
              nombreCuenta: 'Banco - Cuenta Corriente',
              montoDebito: 0,
              montoCredito: 8500.00,
              descripcion: 'Salida de efectivo'
            }
          ],
          estado: 'Enviado',
          año: 2024,
          mes: 1,
          fechaCreacion: '2024-01-18T11:30:00Z',
          fechaModificacion: '2024-01-18T15:45:00Z'
        }
      ]);
      setUsingMockData(true);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateEntry = () => {
    setShowGenerateModal(true);
  };

  const handlePostEntry = async (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres enviar este asiento contable?')) {
      try {
        console.log('📮 Posting accounting entry:', id);
        await apiService.postAccountingEntry(id);
        fetchEntries();
        console.log('✅ Entry posted successfully');
      } catch (error) {
        console.error('💥 Error posting entry:', error);
        // For demo, simulate success
        setEntries(prev => prev.map(entry => 
          entry.id === id ? { ...entry, estado: 'Enviado' as const } : entry
        ));
      }
    }
  };

  const handlePostAllEntries = async () => {
    const pendingEntries = filteredEntries.filter(entry => entry.estado === 'PorEnviar');
    
    if (pendingEntries.length === 0) {
      alert('No hay asientos pendientes por enviar');
      return;
    }

    if (window.confirm(`¿Estás seguro de que quieres enviar todos los ${pendingEntries.length} asientos pendientes?`)) {
      try {
        console.log('📮 Posting all accounting entries...');
        const result = await apiService.postAllAccountingEntries();
        
        console.log('✅ Bulk post result:', result);
        
        // Show results to user
        if (result.asientosEnviados > 0) {
          alert(`✅ ${result.asientosEnviados} asientos enviados exitosamente`);
        }
        if (result.asientosFallidos > 0) {
          alert(`⚠️ ${result.asientosFallidos} asientos fallaron al enviar`);
        }
        
        // Refresh the list
        fetchEntries();
      } catch (error) {
        console.error('💥 Error posting all entries:', error);
        alert('❌ Error al enviar asientos: ' + (error instanceof Error ? error.message : 'Error desconocido'));
      }
    }
  };

  const handleViewDetails = (entry: AccountingEntry) => {
    // Simulate opening entry details
    alert(`Ver detalles del asiento ${entry.numeroAsiento}`);
  };

  const handleEntryGenerated = () => {
    setShowGenerateModal(false);
    fetchEntries();
  };

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case 'PorEnviar':
        return 'bg-yellow-100 text-yellow-800';
      case 'Enviado':
        return 'bg-green-100 text-green-800';
      case 'Anulado':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (estado: string) => {
    switch (estado) {
      case 'PorEnviar':
        return <Clock className="w-3 h-3 mr-1" />;
      case 'Enviado':
        return <CheckCircle className="w-3 h-3 mr-1" />;
      case 'Anulado':
        return <XCircle className="w-3 h-3 mr-1" />;
      default:
        return <Clock className="w-3 h-3 mr-1" />;
    }
  };

  const filteredEntries = entries.filter(entry => {
    if (!entry) return false;
    
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = (
      entry.numeroAsiento.toLowerCase().includes(searchLower) ||
      entry.descripcion.toLowerCase().includes(searchLower)
    );

    const matchesStatus = !filters.estado || entry.estado === filters.estado;
    const matchesYear = !filters.año || entry.año.toString() === filters.año;
    const matchesMonth = !filters.mes || entry.mes.toString() === filters.mes;
    
    let matchesDateRange = true;
    if (filters.fechaInicio || filters.fechaFin) {
      const entryDate = new Date(entry.fecha);
      if (filters.fechaInicio) {
        matchesDateRange = matchesDateRange && entryDate >= new Date(filters.fechaInicio);
      }
      if (filters.fechaFin) {
        matchesDateRange = matchesDateRange && entryDate <= new Date(filters.fechaFin);
      }
    }

    return matchesSearch && matchesStatus && matchesYear && matchesMonth && matchesDateRange;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando asientos contables...</p>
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
                <p>Mostrando datos de ejemplo de asientos contables para demostración.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Asientos Contables</h2>
          <p className="text-gray-600 mt-1">Administra los asientos contables generados automáticamente</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handlePostAllEntries}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            disabled={filteredEntries.filter(entry => entry.estado === 'PorEnviar').length === 0}
          >
            <Send className="w-4 h-4" />
            <span>Enviar Todos</span>
            {filteredEntries.filter(entry => entry.estado === 'PorEnviar').length > 0 && (
              <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full ml-1">
                {filteredEntries.filter(entry => entry.estado === 'PorEnviar').length}
              </span>
            )}
          </button>
          <button
            onClick={handleGenerateEntry}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Generar Asiento</span>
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
              placeholder="Buscar por número de asiento o descripción..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Advanced Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          <select
            value={filters.estado}
            onChange={(e) => setFilters(prev => ({ ...prev, estado: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Todos los estados</option>
            <option value="PorEnviar">Por Enviar</option>
            <option value="Enviado">Enviado</option>
            <option value="Anulado">Anulado</option>
          </select>

          <select
            value={filters.año}
            onChange={(e) => setFilters(prev => ({ ...prev, año: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Todos los años</option>
            <option value="2024">2024</option>
            <option value="2023">2023</option>
          </select>

          <select
            value={filters.mes}
            onChange={(e) => setFilters(prev => ({ ...prev, mes: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Todos los meses</option>
            <option value="1">Enero</option>
            <option value="2">Febrero</option>
            <option value="3">Marzo</option>
            <option value="4">Abril</option>
            <option value="5">Mayo</option>
            <option value="6">Junio</option>
            <option value="7">Julio</option>
            <option value="8">Agosto</option>
            <option value="9">Septiembre</option>
            <option value="10">Octubre</option>
            <option value="11">Noviembre</option>
            <option value="12">Diciembre</option>
          </select>

          <input
            type="date"
            value={filters.fechaEspecifica}
            onChange={(e) => setFilters(prev => ({ 
              ...prev, 
              fechaEspecifica: e.target.value,
              // Clear other date filters when using specific date
              fechaInicio: e.target.value ? '' : prev.fechaInicio,
              fechaFin: e.target.value ? '' : prev.fechaFin
            }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Fecha específica"
            title="Buscar asientos de una fecha específica"
          />

          <input
            type="date"
            value={filters.fechaInicio}
            onChange={(e) => setFilters(prev => ({ 
              ...prev, 
              fechaInicio: e.target.value,
              // Clear specific date when using range
              fechaEspecifica: e.target.value ? '' : prev.fechaEspecifica
            }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Fecha inicio"
            disabled={!!filters.fechaEspecifica}
          />

          <input
            type="date"
            value={filters.fechaFin}
            onChange={(e) => setFilters(prev => ({ 
              ...prev, 
              fechaFin: e.target.value,
              // Clear specific date when using range
              fechaEspecifica: e.target.value ? '' : prev.fechaEspecifica
            }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Fecha fin"
            disabled={!!filters.fechaEspecifica}
          />
        </div>

        {/* Filter Help Text */}
        <div className="text-xs text-gray-500">
          <p>
            💡 Usa "Fecha específica" para buscar asientos de un día exacto, 
            o usa "Fecha inicio/fin" para buscar en un rango de fechas.
          </p>
        </div>
      </div>

      {/* Entries List */}
      <div className="space-y-4">
        {filteredEntries.map((entry) => (
          <div key={entry.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Calculator className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{entry.numeroAsiento}</h3>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(entry.estado)}`}>
                    {getStatusIcon(entry.estado)}
                    {entry.estado === 'PorEnviar' ? 'Por Enviar' : entry.estado}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleViewDetails(entry)}
                  className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                  title="Ver detalles"
                >
                  <Eye className="w-4 h-4" />
                </button>
                {entry.estado === 'PorEnviar' && (
                  <button
                    onClick={() => handlePostEntry(entry.id)}
                    className="p-1 text-green-600 hover:text-green-800 transition-colors"
                    title="Enviar asiento"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Fecha:</span>
                <span className="text-sm font-medium text-gray-900">
                  {new Date(entry.fecha).toLocaleDateString()}
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Monto Total:</span>
                <span className="text-sm font-medium text-gray-900">${entry.montoTotal.toLocaleString()}</span>
              </div>

              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Período:</span>
                <span className="text-sm font-medium text-gray-900">{entry.mes}/{entry.año}</span>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                {entry.descripcion}
              </p>
            </div>

            {/* Account Details */}
            <div className="border-t border-gray-200 pt-4">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Detalles del Asiento</h4>
              <div className="space-y-2">
                {entry.detalles.map((detail) => (
                  <div key={detail.id} className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded">
                    <div className="flex-1">
                      <span className="font-mono text-gray-600">{detail.codigoCuenta}</span>
                      <span className="ml-2 text-gray-900">{detail.nombreCuenta}</span>
                    </div>
                    <div className="flex space-x-4">
                      {detail.montoDebito > 0 && (
                        <span className="text-green-600 font-medium">
                          Débito: ${detail.montoDebito.toLocaleString()}
                        </span>
                      )}
                      {detail.montoCredito > 0 && (
                        <span className="text-red-600 font-medium">
                          Crédito: ${detail.montoCredito.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-xs text-gray-500 mt-4 pt-3 border-t border-gray-200">
              <p>Creado: {new Date(entry.fechaCreacion).toLocaleDateString()}</p>
              {entry.fechaModificacion && (
                <p>Modificado: {new Date(entry.fechaModificacion).toLocaleDateString()}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredEntries.length === 0 && !loading && (
        <div className="text-center py-12">
          <Calculator className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron asientos contables</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || Object.values(filters).some(f => f) 
              ? 'No hay asientos que coincidan con tus criterios de búsqueda.' 
              : 'Los asientos contables se generan automáticamente cuando se emiten cheques.'}
          </p>
        </div>
      )}

      {/* Summary Stats */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumen</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {filteredEntries.length}
            </div>
            <div className="text-sm text-gray-600">Total Asientos</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {filteredEntries.filter(e => e.estado === 'PorEnviar').length}
            </div>
            <div className="text-sm text-gray-600">Por Enviar</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {filteredEntries.filter(e => e.estado === 'Enviado').length}
            </div>
            <div className="text-sm text-gray-600">Enviados</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              ${filteredEntries.reduce((sum, e) => sum + e.montoTotal, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Monto Total</div>
          </div>
        </div>
      </div>

      {/* Generate Entry Modal */}
      {showGenerateModal && (
        <GenerateAccountingEntryModal
          onGenerated={handleEntryGenerated}
          onCancel={() => setShowGenerateModal(false)}
        />
      )}
    </div>
  );
};

export default AccountingList;