// const API_BASE_URL = 'http://api-unapec-v2-env.eba-nxn7y429.us-east-1.elasticbeanstalk.com';
const API_BASE_URL = 'http://localhost:5257';

import { ApiError } from '../utils/apiErrors';

class ApiService {
  private isApiAvailable = false;
  private connectionTested = false;

  private async testApiConnection(): Promise<boolean> {
    return true; // Simplified - let individual requests handle errors
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        let errorData: any = null;
        try {
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            errorData = await response.json();
          } else {
            errorData = await response.text();
          }
        } catch (bodyError) {
          // Ignore body parsing errors
        }
        
        throw ApiError.fromResponse(response, errorData);
      }
      
      // Handle responses that might not have content (like DELETE operations)
      const contentType = response.headers.get('content-type');
      if (response.status === 204 || !contentType || !contentType.includes('application/json')) {
        // No content or not JSON, return empty object
        return {} as T;
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      if (error instanceof Error) {
        throw new ApiError(0, error.message);
      }
      throw new ApiError(0, 'Error de conexión con el servidor');
    }
  }

  // ========================================
  // CONCEPTOS DE PAGO
  // ========================================
  
  async getConcepts(page = 1, limit = 10, search = '', soloActivos = false) {
    const response = await this.request<import('../types').Concept[]>(`/api/conceptospago?soloActivos=${soloActivos}`);
    const concepts = Array.isArray(response) ? response : [];
    
    const filteredConcepts = search 
      ? concepts.filter(concept => 
          concept.descripcion && concept.descripcion.toLowerCase().includes(search.toLowerCase())
        )
      : concepts;
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedConcepts = filteredConcepts.slice(startIndex, endIndex);
    
    return {
      data: paginatedConcepts,
      total: filteredConcepts.length,
      page,
      limit,
      totalPages: Math.ceil(filteredConcepts.length / limit)
    };
  }

  async getConceptById(id: number) {
    return this.request<import('../types').Concept>(`/api/conceptospago/${id}`);
  }

  async createConcept(conceptData: { descripcion: string; estado: boolean }) {
    if (!conceptData.descripcion || conceptData.descripcion.trim() === '') {
      throw new Error('Description is required');
    }
    
    const payload = {
      descripcion: conceptData.descripcion.trim(),
      estado: conceptData.estado
    };
    
    return this.request('/api/conceptospago', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateConcept(id: number, conceptData: { descripcion: string; estado: boolean }) {
    const payload = {
      id: id,
      descripcion: conceptData.descripcion.trim(),
      estado: conceptData.estado
    };
    
    return this.request(`/api/conceptospago/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async deleteConcept(id: number) {
    return this.request(`/api/conceptospago/${id}`, {
      method: 'DELETE',
    });
  }

  // ========================================
  // PROVEEDORES
  // ========================================
  
  async getProviders(page = 1, limit = 10, search = '', soloActivos = false) {
    const response = await this.request<import('../types').Provider[]>(`/api/proveedores?soloActivos=${soloActivos}`);
    const providers = Array.isArray(response) ? response : [];
    
    const filteredProviders = search 
      ? providers.filter(provider => 
          (provider.nombre && provider.nombre.toLowerCase().includes(search.toLowerCase())) ||
          (provider.cedulaRnc && provider.cedulaRnc.includes(search))
        )
      : providers;
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedProviders = filteredProviders.slice(startIndex, endIndex);
    
    return {
      data: paginatedProviders,
      total: filteredProviders.length,
      page,
      limit,
      totalPages: Math.ceil(filteredProviders.length / limit)
    };
  }

  async getProviderById(id: number) {
    return this.request<import('../types').Provider>(`/api/proveedores/${id}`);
  }

  async getProviderByCedula(cedula: string) {
    return this.request<import('../types').Provider>(`/api/proveedores/por-cedula/${encodeURIComponent(cedula)}`);
  }

  async getProvidersByType(tipoPersona: 'Fisica' | 'Juridica') {
    return this.request<import('../types').Provider[]>(`/api/proveedores/por-tipo/${tipoPersona}`);
  }

  async createProvider(providerData: {
    nombre: string;
    tipoPersona: number;
    cedulaRnc: string;
    balance: number;
    cuentaContableProveedor: string;
    estado: boolean;
    email?: string;
    telefono?: string;
    direccion?: string;
  }) {
    const payload = {
      nombre: providerData.nombre.trim(),
      tipoPersona: providerData.tipoPersona,
      cedulaRnc: providerData.cedulaRnc.trim(),
      balance: providerData.balance,
      cuentaContableProveedor: providerData.cuentaContableProveedor.trim(),
      estado: providerData.estado,
      email: providerData.email?.trim(),
      telefono: providerData.telefono?.trim(),
      direccion: providerData.direccion?.trim()
    };
    
    return this.request('/api/proveedores', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateProvider(id: number, providerData: any) {
    const payload = {
      id: id,
      ...providerData
    };
    
    return this.request(`/api/proveedores/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async deleteProvider(id: number) {
    return this.request(`/api/proveedores/${id}`, {
      method: 'DELETE',
    });
  }

  // ========================================
  // SOLICITUDES DE CHEQUES
  // ========================================
  
  async getCheckRequests(page = 1, limit = 10, filters: {
    proveedorId?: number;
    estado?: 'Pendiente' | 'Anulada' | 'ChequeGenerado';
    fechaInicio?: string;
    fechaFin?: string;
  } = {}) {
    const params = new URLSearchParams();
    if (filters.proveedorId) params.append('proveedorId', filters.proveedorId.toString());
    if (filters.estado) params.append('estado', filters.estado);
    if (filters.fechaInicio) params.append('fechaInicio', filters.fechaInicio);
    if (filters.fechaFin) params.append('fechaFin', filters.fechaFin);
    
    const queryString = params.toString();
    const endpoint = `/api/solicitudes${queryString ? '?' + queryString : ''}`;
    
    const response = await this.request(endpoint);
    
    // Map the response data to CheckRequest format for backward compatibility
    if (response && Array.isArray(response)) {
      const { mapSolicitudArrayToCheckRequests } = await import('../utils/apiMappers');
      return {
        data: mapSolicitudArrayToCheckRequests(response),
        totalPages: 1, // API doesn't return pagination info yet
        currentPage: page,
        totalItems: response.length
      };
    }
    
    return response;
  }

  async getCheckRequestById(id: number) {
    const response = await this.request(`/api/solicitudes/${id}`);
    
    // Map the response data to CheckRequest format for backward compatibility
    if (response) {
      const { mapSolicitudToCheckRequest } = await import('../utils/apiMappers');
      return mapSolicitudToCheckRequest(response);
    }
    
    return response;
  }

  async createCheckRequest(requestData: {
    proveedorId: number;
    monto: number;
    cuentaContableProveedor: string;
    cuentaContableBanco: string;
    conceptoId?: number;
    descripcion?: string;
  }) {
    const payload = {
      proveedorId: requestData.proveedorId,
      monto: requestData.monto,
      cuentaContableProveedor: requestData.cuentaContableProveedor.trim(),
      cuentaContableBanco: requestData.cuentaContableBanco.trim(),
      conceptoId: requestData.conceptoId,
      descripcion: requestData.descripcion?.trim()
    };
    
    return this.request('/api/solicitudes', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateCheckRequest(id: number, requestData: {
    monto?: number;
    cuentaContableProveedor?: string;
    cuentaContableBanco?: string;
    conceptoId?: number;
    descripcion?: string;
  }) {
    const payload = {
      id: id,
      ...requestData
    };
    
    return this.request(`/api/solicitudes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async generateCheckForRequest(solicitudId: number, numeroCheque: string) {
    const payload = {
      solicitudId: solicitudId,
      numeroCheque: numeroCheque.trim()
    };
    
    return this.request(`/api/solicitudes/${solicitudId}/generar-cheque`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getAnullableCheckRequests() {
    const response = await this.request('/api/solicitudes/anulables');
    
    // Map the response data to CheckRequest format for backward compatibility
    if (response && Array.isArray(response)) {
      const { mapSolicitudArrayToCheckRequests } = await import('../utils/apiMappers');
      return {
        data: mapSolicitudArrayToCheckRequests(response),
        totalPages: 1,
        currentPage: 1,
        totalItems: response.length
      };
    }
    
    return { data: [], totalPages: 1, currentPage: 1, totalItems: 0 };
  }

  async cancelCheckRequest(id: number) {
    return this.request(`/api/solicitudes/${id}/anular`, {
      method: 'POST',
    });
  }

  // ========================================
  // ASIENTOS CONTABLES
  // ========================================
  
  async getAccountingEntries(page = 1, limit = 10, filters: any = {}) {
    const response = await this.request('/api/asientos');
    
    // Map the response data to AccountingEntry format for backward compatibility
    if (response && Array.isArray(response)) {
      const { mapAsientoArrayToAccountingEntries } = await import('../utils/apiMappers');
      return {
        data: mapAsientoArrayToAccountingEntries(response),
        totalPages: 1, // API doesn't return pagination info yet
        currentPage: page,
        totalItems: response.length
      };
    }
    
    return { data: [], totalPages: 1, currentPage: page, totalItems: 0 };
  }

  async getAccountingEntriesByDate(fecha: string) {
    const response = await this.request(`/api/asientos/por-fecha?fecha=${fecha}`);
    
    // Map the response data to AccountingEntry format for backward compatibility
    if (response && Array.isArray(response)) {
      const { mapAsientoArrayToAccountingEntries } = await import('../utils/apiMappers');
      return mapAsientoArrayToAccountingEntries(response);
    }
    
    return [];
  }

  async getPendingAccountingEntries() {
    const response = await this.request('/api/asientos/por-enviar');
    
    // Map the response data to AccountingEntry format for backward compatibility
    if (response && Array.isArray(response)) {
      const { mapAsientoArrayToAccountingEntries } = await import('../utils/apiMappers');
      return mapAsientoArrayToAccountingEntries(response);
    }
    
    return [];
  }

  async generateAccountingEntry(año: number, mes: number) {
    const payload = {
      año: año,
      mes: mes
    };
    
    return this.request('/api/asientos/generar', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async postAccountingEntry(id: number) {
    return this.request(`/api/asientos/${id}/enviar`, {
      method: 'POST',
    });
  }

  async postAllAccountingEntries() {
    return this.request('/api/asientos/enviar-todos', {
      method: 'POST',
    });
  }

  // ========================================
  // DASHBOARD
  // ========================================
  
  async getDashboardStats() {
    try {
      const response = await this.request<import('../types').DashboardStats>('/api/dashboard/stats');
      
      if (response && typeof response === 'object') {
        // Return the response directly as it matches the new DashboardStats interface
        return { data: response };
      }
      
      throw new Error('Invalid response format');
    } catch (error) {
      // Fallback with default values matching the new interface
      return {
        data: {
          totalProveedores: 0,
          totalSolicitudesPendientes: 0,
          totalChequesGenerados: 0,
          totalSolicitudesAnuladas: 0,
          montoTotalPendiente: 0,
          montoTotalGenerado: 0,
          asientosContablesPendientes: 0,
          asientosContablesEnviados: 0,
          conceptosPagoActivos: 0
        }
      };
    }
  }

  async getDashboardMonthlyStats() {
    try {
      return this.request('/api/dashboard/monthly-stats');
    } catch (error) {
      return null;
    }
  }

  async getDashboardTopProviders() {
    try {
      return this.request('/api/dashboard/top-proveedores');
    } catch (error) {
      return null;
    }
  }

  // ========================================
  // CHEQUES
  // ========================================
  async getChecks(page = 1, limit = 10, filters: {
    proveedorId?: string;
    estado?: string;
    fechaInicio?: string;
    fechaFin?: string;
    montoMinimo?: string;
    montoMaximo?: string;
  } = {}) {
    const params = new URLSearchParams();
    if (filters.proveedorId) params.append('proveedorId', filters.proveedorId);
    if (filters.estado) params.append('estado', filters.estado);
    if (filters.fechaInicio) params.append('fechaInicio', filters.fechaInicio);
    if (filters.fechaFin) params.append('fechaFin', filters.fechaFin);
    if (filters.montoMinimo) params.append('montoMinimo', filters.montoMinimo);
    if (filters.montoMaximo) params.append('montoMaximo', filters.montoMaximo);
    params.append('tieneChequeGenerado', 'true');
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    
    const queryString = params.toString();
    const endpoint = `/api/solicitudes${queryString ? '?' + queryString : ''}`;
    
    const response = await this.request<import('../types').SolicitudChequeDto[]>(endpoint);
    
    return {
      data: Array.isArray(response) ? response : [],
      total: Array.isArray(response) ? response.length : 0,
      page,
      limit,
      totalPages: Math.ceil((Array.isArray(response) ? response.length : 0) / limit)
    };
  }
}

export const apiService = new ApiService();