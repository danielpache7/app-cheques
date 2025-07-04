// ========================================
// CONCEPTOS DE PAGO
// ========================================
export interface Concept {
  id: number;
  descripcion: string;
  estado: boolean;
  fechaCreacion: string;
  fechaModificacion: string | null;
}

// ========================================
// PROVEEDORES
// ========================================
export interface Provider {
  id: number;
  nombre: string;
  tipoPersona: 'Fisica' | 'Juridica';
  cedulaRnc: string;
  balance: number;
  cuentaContableProveedor: string;
  estado: boolean;
  email?: string;
  telefono?: string;
  direccion?: string;
  fechaCreacion: string;
  fechaModificacion: string | null;
}

// ========================================
// SOLICITUDES DE CHEQUES
// ========================================
export interface CheckRequest {
  id: number;
  numeroSolicitud: string;
  proveedorId: number;
  proveedor?: Provider;
  monto: number;
  fechaSolicitud: string;
  estado: 'Pendiente' | 'Anulada' | 'ChequeGenerado';
  conceptoId?: number;
  concepto?: Concept;
  cuentaContableProveedor: string;
  cuentaContableBanco: string;
  descripcion?: string;
  fechaCreacion: string;
  fechaModificacion: string | null;
}

// ========================================
// CHEQUES
// ========================================
export interface Check {
  id: number;
  numeroCheque: string;
  solicitudId: number;
  solicitud?: CheckRequest;
  proveedorId: number;
  proveedor?: Provider;
  monto: number;
  fechaEmision: string;
  estado: 'Emitido' | 'Cobrado' | 'Anulado';
  fechaCreacion: string;
  fechaModificacion: string | null;
}

// ========================================
// ASIENTOS CONTABLES
// ========================================
export interface AccountingEntry {
  id: number;
  numeroAsiento: string;
  fecha: string;
  descripcion: string;
  montoTotal: number;
  detalles: AccountingEntryDetail[];
  estado: 'PorEnviar' | 'Enviado' | 'Anulado';
  año: number;
  mes: number;
  fechaCreacion: string;
  fechaModificacion: string | null;
}

export interface AccountingEntryDetail {
  id: number;
  codigoCuenta: string;
  nombreCuenta: string;
  montoDebito: number;
  montoCredito: number;
  descripcion: string;
}

// ========================================
// USUARIOS
// ========================================
export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'operator' | 'viewer';
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

// ========================================
// DASHBOARD
// ========================================
export interface DashboardStats {
  totalProviders: number;
  pendingRequests: number;
  generatedChecks: number;
  totalAmount: number;
  recentRequests: CheckRequest[];
  recentChecks: Check[];
}

// ========================================
// API RESPONSES
// ========================================
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}