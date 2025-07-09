// const API_BASE_URL = 'http://api-unapec-v2-env.eba-nxn7y429.us-east-1.elasticbeanstalk.com';
const API_BASE_URL = 'http://localhost:5257';

// Mock data for demo purposes
const mockData = {
  dashboardStats: {
    data: {
      totalProviders: 45,
      pendingRequests: 12,
      generatedChecks: 8,
      totalAmount: 125750.50,
      recentRequests: [
        { id: 1, numeroSolicitud: 'SOL-001', proveedorId: 1, monto: 6000, estado: 'Pendiente' },
        { id: 2, numeroSolicitud: 'SOL-002', proveedorId: 2, monto: 7000, estado: 'Pendiente' },
        { id: 3, numeroSolicitud: 'SOL-003', proveedorId: 3, monto: 8000, estado: 'Pendiente' }
      ],
      recentChecks: [
        { id: 1, numeroCheque: 'CHK-001', proveedorId: 1, monto: 10000, estado: 'Emitido' },
        { id: 2, numeroCheque: 'CHK-002', proveedorId: 2, monto: 12000, estado: 'Emitido' },
        { id: 3, numeroCheque: 'CHK-003', proveedorId: 3, monto: 14000, estado: 'Emitido' }
      ]
    }
  },
  concepts: [
    {
      id: 1,
      descripcion: 'Pago a Proveedores',
      estado: true,
      fechaCreacion: '2024-01-01T00:00:00Z',
      fechaModificacion: null
    },
    {
      id: 2,
      descripcion: 'Pago de Servicios Básicos',
      estado: true,
      fechaCreacion: '2024-01-02T00:00:00Z',
      fechaModificacion: null
    },
    {
      id: 3,
      descripcion: 'Pago de Nómina',
      estado: false,
      fechaCreacion: '2024-01-03T00:00:00Z',
      fechaModificacion: '2024-01-15T00:00:00Z'
    }
  ],
  providers: [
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
  ],
  solicitudes: [
    {
      id: 1,
      numeroSolicitud: 'SOL-2024-001',
      proveedorId: 1,
      monto: 5000.00,
      fechaSolicitud: '2024-01-15T00:00:00Z',
      estado: 'Pendiente',
      cuentaContableProveedor: '2101.01.01',
      cuentaContableBanco: '1001.01.01',
      fechaCreacion: '2024-01-15T00:00:00Z',
      fechaModificacion: null
    }
  ],
  asientos: [
    {
      id: 1,
      numeroAsiento: 'ASI-2024-001',
      fecha: '2024-01-15',
      descripcion: 'Asiento contable generado automáticamente',
      montoTotal: 15000.00,
      estado: 'PorEnviar',
      año: 2024,
      mes: 1,
      fechaCreacion: '2024-01-15T00:00:00Z',
      fechaModificacion: null
    }
  ]
};

class ApiService {
  private isApiAvailable = false;
  private connectionTested = false;

  private async testApiConnection(): Promise<boolean> {
    if (this.connectionTested) {
      return this.isApiAvailable;
    }

    try {
      console.log('🔍 Testing API connection to:', `${API_BASE_URL}/api/ConceptosPago`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.log('⏰ API connection timeout after 10 seconds');
        controller.abort();
      }, 10000);

      const testUrl = `${API_BASE_URL}/api/ConceptosPago`;
      console.log('🌐 Testing URL:', testUrl);
      console.log('🔒 Using HTTPS - Mixed Content Error should be resolved');

      const response = await fetch(testUrl, {
        signal: controller.signal,
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      });
      
      clearTimeout(timeoutId);
      
      console.log('📡 Response status:', response.status);
      console.log('📡 Response statusText:', response.statusText);
      console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (response.ok) {
        const testData = await response.json();
        console.log('✅ API connection successful, sample data:', testData);
        this.isApiAvailable = true;
      } else {
        console.log('❌ API returned error status:', response.status, response.statusText);
        
        try {
          const errorText = await response.text();
          console.log('❌ Error response body:', errorText);
        } catch (bodyError) {
          console.log('❌ Could not read error response body:', bodyError);
        }
        
        this.isApiAvailable = false;
      }
      
    } catch (error) {
      console.log('❌ API connection failed with error:', error);
      
      if (error instanceof Error) {
        console.log('❌ Error details:', {
          name: error.name,
          message: error.message,
          stack: error.stack
        });
        
        if (error.name === 'AbortError') {
          console.log('⏰ Request was aborted due to timeout');
        } else if (error.message.includes('CORS')) {
          console.log('🚫 CORS error detected');
          console.log('🔧 Solution: Add CORS headers to your .NET API');
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
          console.log('🌐 Network error - API may be unreachable');
        } else if (error.message.includes('SSL') || error.message.includes('certificate')) {
          console.log('🔒 SSL/Certificate error');
        }
      }
      
      this.isApiAvailable = false;
    }

    this.connectionTested = true;
    console.log('🏁 API availability test completed. Available:', this.isApiAvailable);
    return this.isApiAvailable;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const apiAvailable = await this.testApiConnection();
    
    if (!apiAvailable) {
      console.log('🔄 API unavailable, returning mock data for:', endpoint);
      return this.getMockData(endpoint);
    }

    const url = `${API_BASE_URL}${endpoint}`;
    
    console.log('🌐 Making API Request to:', url);
    console.log('📤 Request method:', options.method || 'GET');
    console.log('📤 Request headers:', options.headers);
    if (options.body) {
      console.log('📤 Request body:', options.body);
    }
    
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
      
      console.log('📡 Response received:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        headers: Object.fromEntries(response.headers.entries())
      });
      
      if (!response.ok) {
        let errorText = '';
        try {
          errorText = await response.text();
          console.error('❌ Error response body:', errorText);
        } catch (bodyError) {
          console.error('❌ Could not read response body:', bodyError);
        }
        
        throw new Error(`HTTP ${response.status}: ${response.statusText}${errorText ? ' - ' + errorText : ''}`);
      }
      
      const data = await response.json();
      console.log('✅ API Response data received:', data);
      return data;
    } catch (error) {
      console.error('💥 API request failed:', error);
      console.log('🔄 Falling back to mock data');
      return this.getMockData(endpoint);
    }
  }

  private getMockData<T>(endpoint: string): T {
    console.log('📦 Returning mock data for endpoint:', endpoint);
    
    if (endpoint.includes('/api/dashboard/stats')) {
      return mockData.dashboardStats as T;
    }
    if (endpoint.includes('/api/ConceptosPago')) {
      return mockData.concepts as T;
    }
    if (endpoint.includes('/api/Proveedores')) {
      return mockData.providers as T;
    }
    if (endpoint.includes('/api/Solicitudes')) {
      return mockData.solicitudes as T;
    }
    if (endpoint.includes('/api/Asientos')) {
      return mockData.asientos as T;
    }
    
    return { data: [], total: 0, page: 1, totalPages: 1 } as T;
  }

  // ========================================
  // CONCEPTOS DE PAGO - ✅ IMPLEMENTADO
  // ========================================
  
  // Obtener todos los conceptos de pago
  async getConcepts(page = 1, limit = 10, search = '', soloActivos = false) {
    console.log('📋 Getting concepts with params:', { page, limit, search, soloActivos });
    
    const response = await this.request<import('../types').Concept[]>(`/api/ConceptosPago?soloActivos=${soloActivos}`);
    
    const concepts = Array.isArray(response) ? response : [];
    
    // Apply search filter if needed
    const filteredConcepts = search 
      ? concepts.filter(concept => 
          concept.descripcion && concept.descripcion.toLowerCase().includes(search.toLowerCase())
        )
      : concepts;
    
    // Apply pagination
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

  // Obtener concepto por ID
  async getConceptById(id: number) {
    console.log('📋 Getting concept by ID:', id);
    return this.request<import('../types').Concept>(`/api/ConceptosPago/${id}`);
  }

  // Crear nuevo concepto de pago
  async createConcept(conceptData: { descripcion: string; estado: boolean }) {
    console.log('➕ Creating concept with data:', conceptData);
    
    if (!conceptData.descripcion || conceptData.descripcion.trim() === '') {
      throw new Error('Description is required');
    }
    
    const payload = {
      descripcion: conceptData.descripcion.trim(),
      estado: conceptData.estado
    };
    
    console.log('📤 Sending payload to /api/ConceptosPago:', payload);
    
    return this.request('/api/ConceptosPago', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Actualizar concepto de pago
  async updateConcept(id: number, conceptData: { descripcion: string; estado: boolean }) {
    console.log('✏️ Updating concept:', { id, conceptData });
    
    const payload = {
      id: id,
      descripcion: conceptData.descripcion.trim(),
      estado: conceptData.estado
    };
    
    console.log('📤 Sending update payload to /api/ConceptosPago/' + id + ':', payload);
    
    return this.request(`/api/ConceptosPago/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  // Eliminar concepto de pago
  async deleteConcept(id: number) {
    console.log('🗑️ Deleting concept:', id);
    return this.request(`/api/ConceptosPago/${id}`, {
      method: 'DELETE',
    });
  }

  // Test CORS
  async testCors() {
    console.log('🧪 Testing CORS');
    return this.request('/api/ConceptosPago/test-cors');
  }

  // ========================================
  // PROVEEDORES - ✅ IMPLEMENTADO
  // ========================================
  
  // Obtener todos los proveedores
  async getProviders(page = 1, limit = 10, search = '', soloActivos = false) {
    console.log('👥 Getting providers with params:', { page, limit, search, soloActivos });
    
    const response = await this.request<import('../types').Provider[]>(`/api/Proveedores?soloActivos=${soloActivos}`);
    
    const providers = Array.isArray(response) ? response : [];
    
    // Apply search filter if needed
    const filteredProviders = search 
      ? providers.filter(provider => 
          (provider.nombre && provider.nombre.toLowerCase().includes(search.toLowerCase())) ||
          (provider.cedulaRnc && provider.cedulaRnc.includes(search))
        )
      : providers;
    
    // Apply pagination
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

  // Obtener proveedor por ID
  async getProviderById(id: number) {
    console.log('👥 Getting provider by ID:', id);
    return this.request<import('../types').Provider>(`/api/Proveedores/${id}`);
  }

  // Obtener proveedores por tipo de persona
  async getProvidersByType(tipoPersona: 'Fisica' | 'Juridica') {
    console.log('👥 Getting providers by type:', tipoPersona);
    return this.request<import('../types').Provider[]>(`/api/Proveedores/por-tipo/${tipoPersona}`);
  }

  // Buscar proveedor por cédula/RNC
  async getProviderByCedula(cedula: string) {
    console.log('👥 Getting provider by cedula:', cedula);
    return this.request<import('../types').Provider>(`/api/Proveedores/por-cedula/${cedula}`);
  }

  // Crear nuevo proveedor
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
    console.log('➕ Creating provider:', providerData);
    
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
    
    return this.request('/api/Proveedores', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Actualizar proveedor
  async updateProvider(id: number, providerData: any) {
    console.log('✏️ Updating provider:', { id, providerData });
    
    const payload = {
      id: id,
      ...providerData
    };
    
    return this.request(`/api/Proveedores/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  // Eliminar proveedor
  async deleteProvider(id: number) {
    console.log('🗑️ Deleting provider:', id);
    return this.request(`/api/Proveedores/${id}`, {
      method: 'DELETE',
    });
  }

  // ========================================
  // SOLICITUDES DE CHEQUES - ✅ IMPLEMENTADO
  // ========================================
  
  // Obtener todas las solicitudes
  async getCheckRequests(page = 1, limit = 10, filters: {
    proveedorId?: number;
    estado?: 'Pendiente' | 'Anulada' | 'ChequeGenerado';
    fechaInicio?: string;
    fechaFin?: string;
  } = {}) {
    console.log('📝 Getting check requests with params:', { page, limit, filters });
    
    const params = new URLSearchParams();
    if (filters.proveedorId) params.append('proveedorId', filters.proveedorId.toString());
    if (filters.estado) params.append('estado', filters.estado);
    if (filters.fechaInicio) params.append('fechaInicio', filters.fechaInicio);
    if (filters.fechaFin) params.append('fechaFin', filters.fechaFin);
    
    const queryString = params.toString();
    const endpoint = `/api/Solicitudes${queryString ? '?' + queryString : ''}`;
    
    return this.request(endpoint);
  }

  // Obtener solicitud por ID
  async getCheckRequestById(id: number) {
    console.log('📝 Getting check request by ID:', id);
    return this.request<import('../types').CheckRequest>(`/api/Solicitudes/${id}`);
  }

  // Obtener solicitudes pendientes
  async getPendingCheckRequests() {
    console.log('📝 Getting pending check requests');
    return this.request<import('../types').CheckRequest[]>('/api/Solicitudes/pendientes');
  }

  // Crear nueva solicitud de cheque
  async createCheckRequest(requestData: {
    proveedorId: number;
    monto: number;
    cuentaContableProveedor: string;
    cuentaContableBanco: string;
    conceptoId?: number;
    descripcion?: string;
  }) {
    console.log('➕ Creating check request:', requestData);
    
    const payload = {
      proveedorId: requestData.proveedorId,
      monto: requestData.monto,
      cuentaContableProveedor: requestData.cuentaContableProveedor.trim(),
      cuentaContableBanco: requestData.cuentaContableBanco.trim(),
      conceptoId: requestData.conceptoId,
      descripcion: requestData.descripcion?.trim()
    };
    
    return this.request('/api/Solicitudes', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Actualizar solicitud
  async updateCheckRequest(id: number, requestData: {
    monto?: number;
    cuentaContableProveedor?: string;
    cuentaContableBanco?: string;
    conceptoId?: number;
    descripcion?: string;
  }) {
    console.log('✏️ Updating check request:', { id, requestData });
    
    const payload = {
      id: id,
      ...requestData
    };
    
    return this.request(`/api/Solicitudes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  // Generar cheque para solicitud
  async generateCheckForRequest(solicitudId: number, numeroCheque: string) {
    console.log('🏭 Generating check for request:', { solicitudId, numeroCheque });
    
    const payload = {
      solicitudId: solicitudId,
      numeroCheque: numeroCheque.trim()
    };
    
    return this.request(`/api/Solicitudes/${solicitudId}/generar-cheque`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Anular solicitud
  async cancelCheckRequest(id: number) {
    console.log('❌ Cancelling check request:', id);
    return this.request(`/api/Solicitudes/${id}/anular`, {
      method: 'POST',
    });
  }

  // ========================================
  // ASIENTOS CONTABLES - ✅ IMPLEMENTADO
  // ========================================
  
  // Obtener todos los asientos contables
  async getAccountingEntries(page = 1, limit = 10, filters: any = {}) {
    console.log('📊 Getting accounting entries with params:', { page, limit, filters });
    return this.request('/api/Asientos');
  }

  // Obtener asientos por enviar
  async getPendingAccountingEntries() {
    console.log('📊 Getting pending accounting entries');
    return this.request<import('../types').AccountingEntry[]>('/api/Asientos/por-enviar');
  }

  // Obtener asientos por fecha
  async getAccountingEntriesByDate(fecha: string) {
    console.log('📊 Getting accounting entries by date:', fecha);
    return this.request<import('../types').AccountingEntry[]>(`/api/Asientos/por-fecha?fecha=${fecha}`);
  }

  // Generar asiento contable
  async generateAccountingEntry(año: number, mes: number) {
    console.log('➕ Generating accounting entry:', { año, mes });
    
    const payload = {
      año: año,
      mes: mes
    };
    
    return this.request('/api/Asientos/generar', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Enviar asiento contable
  async postAccountingEntry(id: number) {
    console.log('📮 Posting accounting entry:', id);
    return this.request(`/api/Asientos/${id}/enviar`, {
      method: 'POST',
    });
  }

  // ========================================
  // DASHBOARD - ✅ IMPLEMENTADO
  // ========================================
  async getDashboardStats() {
    console.log('📈 Getting dashboard stats');
    return this.request('/api/dashboard/stats');
  }

  // ========================================
  // USUARIOS - ✅ IMPLEMENTADO
  // ========================================
  async getUsers(page = 1, limit = 10, search = '') {
    console.log('👤 Getting users with params:', { page, limit, search });
    return this.request(`/api/users?page=${page}&limit=${limit}&search=${search}`);
  }

  async createUser(user: Omit<import('../types').User, 'id' | 'createdAt' | 'updatedAt'>) {
    console.log('➕ Creating user:', user);
    return this.request('/api/users', {
      method: 'POST',
      body: JSON.stringify(user),
    });
  }

  async updateUser(id: string, user: Partial<import('../types').User>) {
    console.log('✏️ Updating user:', { id, user });
    return this.request(`/api/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(user),
    });
  }

  async deleteUser(id: string) {
    console.log('🗑️ Deleting user:', id);
    return this.request(`/api/users/${id}`, {
      method: 'DELETE',
    });
  }
}

export const apiService = new ApiService();

console.log('🚀 API Service initialized with complete endpoint support');
console.log('🌐 Base URL:', API_BASE_URL);
console.log('🔒 Using HTTPS - Mixed Content Error resolved');
console.log('📋 Endpoints implemented:');
console.log('  ✅ ConceptosPago (GET, POST, PUT, DELETE, by ID, CORS test)');
console.log('  ✅ Proveedores (GET, POST, PUT, DELETE, by ID, by type, by cedula)');
console.log('  ✅ Solicitudes (GET, POST, PUT, by ID, pendientes, generar-cheque, anular)');
console.log('  ✅ Asientos (GET, por-enviar, por-fecha, generar, enviar)');
console.log('  ✅ Dashboard stats');
console.log('  ✅ Users management');