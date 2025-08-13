import React, { useState, useEffect } from 'react';
import { X, Calendar, DollarSign, Building, FileText } from 'lucide-react';
import { CheckRequest, Provider, Concept } from '../../types';
import { apiService } from '../../services/api';

interface CheckRequestFormProps {
  checkRequest?: CheckRequest | null;
  onSubmit: (data: Partial<CheckRequest>) => void;
  onCancel: () => void;
}

const CheckRequestForm: React.FC<CheckRequestFormProps> = ({ checkRequest, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<{
    proveedorId: number;
    monto: number;
    conceptoId?: number;
    cuentaContableProveedor: string;
    cuentaContableBanco: string;
    descripcion: string;
  }>({
    proveedorId: 0,
    monto: 0,
    cuentaContableProveedor: '',
    cuentaContableBanco: '',
    descripcion: '',
  });

  const [providers, setProviders] = useState<Provider[]>([]);
  const [concepts, setConcepts] = useState<Concept[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProviders();
    fetchConcepts();
    
    if (checkRequest) {
      setFormData({
        proveedorId: checkRequest.proveedorId,
        monto: checkRequest.monto,
        conceptoId: checkRequest.conceptoId || 0,
        cuentaContableProveedor: checkRequest.cuentaContableProveedor,
        cuentaContableBanco: checkRequest.cuentaContableBanco,
        descripcion: checkRequest.descripcion || '',
      });
    }
  }, [checkRequest]);

  const fetchProviders = async () => {
    try {
      const response = await apiService.getProviders(1, 100, '', true);
      setProviders(response.data || []);
    } catch (error) {
      console.error('Error fetching providers:', error);
    }
  };

  const fetchConcepts = async () => {
    try {
      const response = await apiService.getConcepts(1, 100, '', true);
      setConcepts(response.data || []);
    } catch (error) {
      console.error('Error fetching concepts:', error);
    }
  };

  const handleProviderChange = (proveedorId: number) => {
    const selectedProvider = providers.find(p => p.id === proveedorId);
    if (selectedProvider) {
      setFormData(prev => ({
        ...prev,
        proveedorId,
        cuentaContableProveedor: selectedProvider.cuentaContableProveedor
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors: Record<string, string> = {};
    
    if (!formData.proveedorId) {
      newErrors.proveedorId = 'El proveedor es requerido';
    }
    
    if (!formData.monto || formData.monto <= 0) {
      newErrors.monto = 'El monto debe ser mayor a 0';
    }
    
    if (!formData.cuentaContableProveedor.trim()) {
      newErrors.cuentaContableProveedor = 'La cuenta contable del proveedor es requerida';
    }
    
    if (!formData.cuentaContableBanco.trim()) {
      newErrors.cuentaContableBanco = 'La cuenta contable del banco es requerida';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Limpiar el objeto antes de enviar
    const dataToSend = { ...formData };
    if (!dataToSend.conceptoId || dataToSend.conceptoId === 0) {
      delete dataToSend.conceptoId;
    }
    onSubmit(dataToSend);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (name === 'proveedorId') {
      handleProviderChange(parseInt(value));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'number' ? parseFloat(value) || 0 : value
      }));
    }
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              {checkRequest ? 'Editar Solicitud de Cheque' : 'Nueva Solicitud de Cheque'}
            </h2>
            <button
              onClick={onCancel}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Proveedor *
              </label>
              <select
                name="proveedorId"
                value={formData.proveedorId}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.proveedorId ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value={0}>Seleccionar proveedor</option>
                {providers.map((provider) => (
                  <option key={provider.id} value={provider.id}>
                    {provider.nombre} - {provider.cedulaRnc}
                  </option>
                ))}
              </select>
              {errors.proveedorId && (
                <p className="text-red-500 text-sm mt-1">{errors.proveedorId}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Monto *
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="number"
                  name="monto"
                  value={formData.monto}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.monto ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                />
              </div>
              {errors.monto && (
                <p className="text-red-500 text-sm mt-1">{errors.monto}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Concepto de Pago
              </label>
              <select
                name="conceptoId"
                value={formData.conceptoId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value={0}>Seleccionar concepto (opcional)</option>
                {concepts.map((concept) => (
                  <option key={concept.id} value={concept.id}>
                    {concept.descripcion}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cuenta Contable Proveedor *
              </label>
              <input
                type="text"
                name="cuentaContableProveedor"
                value={formData.cuentaContableProveedor}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.cuentaContableProveedor ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="ej: 2101.01.01"
              />
              {errors.cuentaContableProveedor && (
                <p className="text-red-500 text-sm mt-1">{errors.cuentaContableProveedor}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cuenta Contable Banco *
              </label>
              <input
                type="text"
                name="cuentaContableBanco"
                value={formData.cuentaContableBanco}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.cuentaContableBanco ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="ej: 1001.01.01"
              />
              {errors.cuentaContableBanco && (
                <p className="text-red-500 text-sm mt-1">{errors.cuentaContableBanco}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción
            </label>
            <textarea
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Descripción adicional de la solicitud (opcional)"
            />
          </div>

          <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Guardando...' : checkRequest ? 'Actualizar Solicitud' : 'Crear Solicitud'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CheckRequestForm;