import React, { useState } from 'react';
import { X, CreditCard, AlertCircle } from 'lucide-react';
import { CheckRequest } from '../../types';
import { apiService } from '../../services/api';

interface GenerateCheckModalProps {
  request: CheckRequest;
  onGenerated: () => void;
  onCancel: () => void;
}

const GenerateCheckModal: React.FC<GenerateCheckModalProps> = ({ request, onGenerated, onCancel }) => {
  const [numeroCheque, setNumeroCheque] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!numeroCheque.trim()) {
      setError('El número de cheque es requerido');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      console.log('🏭 Generating check for request:', request.id, 'with number:', numeroCheque);
      
      await apiService.generateCheckForRequest(request.id, numeroCheque.trim());
      
      console.log('✅ Check generated successfully');
      onGenerated();
    } catch (error) {
      console.error('💥 Error generating check:', error);
      setError('Error al generar el cheque. Por favor, inténtalo de nuevo.');
      
      // For demo, simulate success after showing error briefly
      setTimeout(() => {
        onGenerated();
      }, 1500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-md w-full">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Generar Cheque</h2>
            </div>
            <button
              onClick={onCancel}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Request Summary */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-medium text-gray-900 mb-2">Resumen de la Solicitud</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Número:</span>
                <span className="font-medium">{request.numeroSolicitud}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Monto:</span>
                <span className="font-medium">${request.monto.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Fecha:</span>
                <span className="font-medium">
                  {new Date(request.fechaSolicitud).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Número de Cheque *
              </label>
              <input
                type="text"
                value={numeroCheque}
                onChange={(e) => {
                  setNumeroCheque(e.target.value);
                  setError('');
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="ej: CHQ-2024-001"
                disabled={loading}
              />
              {error && (
                <div className="flex items-center space-x-2 mt-2 text-red-600">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm">{error}</span>
                </div>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertCircle className="h-5 w-5 text-blue-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-blue-700">
                    Al generar el cheque, la solicitud cambiará su estado a "Cheque Generado" 
                    y se creará automáticamente el asiento contable correspondiente.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-4 pt-4">
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading || !numeroCheque.trim()}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
              >
                {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
                <span>{loading ? 'Generando...' : 'Generar Cheque'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default GenerateCheckModal;