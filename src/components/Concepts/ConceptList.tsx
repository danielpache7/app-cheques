import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, Filter, FileText, CheckCircle, XCircle } from 'lucide-react';
import { Concept } from '../../types';
import { apiService } from '../../services/api';
import ConceptForm from './ConceptForm';

const ConceptList: React.FC = () => {
  const [concepts, setConcepts] = useState<Concept[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedConcept, setSelectedConcept] = useState<Concept | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [usingMockData, setUsingMockData] = useState(false);

  useEffect(() => {
    fetchConcepts();
  }, [currentPage, searchTerm]);

  const fetchConcepts = async () => {
    try {
      setLoading(true);
      console.log('📋 Fetching concepts...');
      const response = await apiService.getConcepts(currentPage, 10, searchTerm);
      console.log('📋 Concepts response:', response);
      
      setConcepts(response.data || []);
      setTotalPages(response.totalPages || 1);
      setUsingMockData(false);
    } catch (error) {
      console.error('Error fetching concepts:', error);
      // Mock data for demo
      setConcepts([
        {
          id: 1,
          descripcion: 'Pago a Proveedores',
          estado: true,
          fechaCreacion: '2024-01-01T00:00:00Z',
          fechaModificacion: null
        },
        {
          id: 2,
          descripcion: 'Pago de Servicios',
          estado: true,
          fechaCreacion: '2024-01-01T00:00:00Z',
          fechaModificacion: null
        }
      ]);
      setUsingMockData(true);
    } finally {
      setLoading(false);
    }
  };

  const handleAddConcept = () => {
    setSelectedConcept(null);
    setShowForm(true);
  };

  const handleEditConcept = (concept: Concept) => {
    setSelectedConcept(concept);
    setShowForm(true);
  };

  const handleDeleteConcept = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this concept?')) {
      try {
        await apiService.deleteConcept(id);
        fetchConcepts();
      } catch (error) {
        console.error('Error deleting concept:', error);
        // For demo, just remove from local state
        setConcepts(prev => prev.filter(c => c.id !== id));
      }
    }
  };

  const handleFormSubmit = async (data: { descripcion: string; estado: boolean }) => {
    try {
      console.log('📝 Submitting concept form with data:', data);
      
      if (selectedConcept) {
        console.log('✏️ Updating existing concept:', selectedConcept.id);
        await apiService.updateConcept(selectedConcept.id, data);
      } else {
        console.log('➕ Creating new concept');
        await apiService.createConcept(data);
      }
      
      setShowForm(false);
      fetchConcepts();
      console.log('✅ Concept operation completed successfully');
    } catch (error) {
      console.error('💥 Error saving concept:', error);
      // For demo, simulate success
      setShowForm(false);
      fetchConcepts();
    }
  };

  const filteredConcepts = concepts.filter(concept => {
    if (!concept) return false;
    
    const descripcion = concept.descripcion || '';
    const searchLower = searchTerm.toLowerCase();
    
    return descripcion.toLowerCase().includes(searchLower);
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading concepts...</p>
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
                Demo Mode Active
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>Showing sample concept data for demonstration purposes.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Payment Concepts</h2>
          <p className="text-gray-600 mt-1">Manage payment concepts and categories for check requests</p>
        </div>
        <button
          onClick={handleAddConcept}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Concept</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search concepts by description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4" />
            <span>Filter</span>
          </button>
        </div>
      </div>

      {/* Concepts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredConcepts.map((concept) => (
          <div key={concept.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Concept #{concept.id}</h3>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    concept.estado 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {concept.estado ? (
                      <CheckCircle className="w-3 h-3 mr-1" />
                    ) : (
                      <XCircle className="w-3 h-3 mr-1" />
                    )}
                    {concept.estado ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleEditConcept(concept)}
                  className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                  title="Edit concept"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteConcept(concept.id)}
                  className="p-1 text-red-600 hover:text-red-800 transition-colors"
                  title="Delete concept"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <p className="text-gray-600 text-sm mb-4 line-clamp-3">
              {concept.descripcion || 'No description available'}
            </p>
            
            <div className="text-xs text-gray-500">
              <p>Created: {concept.fechaCreacion ? new Date(concept.fechaCreacion).toLocaleDateString() : 'Unknown'}</p>
              <p>Modified: {concept.fechaModificacion ? new Date(concept.fechaModificacion).toLocaleDateString() : 'Never'}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredConcepts.length === 0 && !loading && (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No concepts found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm ? 'No concepts match your search criteria.' : 'Get started by creating your first payment concept.'}
          </p>
          {!searchTerm && (
            <button
              onClick={handleAddConcept}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Add First Concept
            </button>
          )}
        </div>
      )}

      {/* Pagination */}
      {filteredConcepts.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {filteredConcepts.length} of {concepts.length} concepts
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50 hover:bg-gray-50 transition-colors"
              >
                Previous
              </button>
              <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded">
                {currentPage}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-gray-300 rounded disabled:opacity-50 hover:bg-gray-50 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Concept Form Modal */}
      {showForm && (
        <ConceptForm
          concept={selectedConcept}
          onSubmit={handleFormSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
};

export default ConceptList;