// ========================================
// ENUMS (Aligned with OpenAPI)
// ========================================
export enum EstadoSolicitud {
  Pendiente = 'Pendiente',
  Anulada = 'Anulada',
  ChequeGenerado = 'ChequeGenerado',
}

export enum TipoPersona {
  Fisica = 'Fisica',
  Juridica = 'Juridica',
}

// ========================================
// CONCEPTOS DE PAGO
// ========================================
export interface ConceptoPagoDto {
  id: number;
  descripcion: string;
  estado: boolean;
  fechaCreacion: string;
  fechaModificacion: string | null;
}

// Backward compatibility alias
export interface Concept extends ConceptoPagoDto {}

// ========================================
// PROVEEDORES
// ========================================
export interface ProveedorDto {
  id: number;
  nombre: string;
  tipoPersona: TipoPersona | 'Fisica' | 'Juridica'; // Support both enum and string
  tipoPersonaDescripcion?: string;
  cedulaRnc: string;
  balance: number;
  cuentaContableProveedor: string;
  estado: boolean;
  fechaCreacion: string;
  fechaModificacion: string | null;
}

// Backward compatibility alias
export interface Provider extends ProveedorDto {
  email?: string;
  telefono?: string;
  direccion?: string;
}

// ========================================
// SOLICITUDES DE CHEQUES
// ========================================
export interface SolicitudChequeDto {
  id: number;
  proveedorId: number;
  proveedorNombre?: string;
  proveedor?: ProveedorDto;
  monto: number;
  fechaRegistro: string;
  estado: EstadoSolicitud | 'Pendiente' | 'Anulada' | 'ChequeGenerado'; // Support both enum and string
  estadoDescripcion?: string;
  conceptoId?: number;
  concepto?: ConceptoPagoDto;
  cuentaContableProveedor: string;
  cuentaContableBanco: string;
  descripcion?: string;
  numeroCheque?: string;
  fechaGeneracionCheque?: string;
  fechaModificacion: string | null;
}

// Backward compatibility alias
export interface CheckRequest
  extends Omit<SolicitudChequeDto, "fechaRegistro" | "estado"> {
  numeroSolicitud: string;
  fechaSolicitud: string;
  estado: "Pendiente" | "Anulada" | "ChequeGenerado";
  fechaCreacion: string;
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
  estado: "Emitido" | "Cobrado" | "Anulado";
  fechaCreacion: string;
  fechaModificacion: string | null;
}

// ========================================
// ASIENTOS CONTABLES
// ========================================
export interface AsientoContableDto {
  id: number;
  fecha: string;
  cuentaContable: string;
  montoTotal: number;
  descripcion: string;
  numeroAsiento: string;
  enviado: boolean;
  fechaEnvio?: string;
  fechaCreacion: string;
}

// Backward compatibility alias
export interface AccountingEntry
  extends Omit<AsientoContableDto, "cuentaContable" | "enviado"> {
  detalles: AccountingEntryDetail[];
  estado: "PorEnviar" | "Enviado" | "Anulado";
  año: number;
  mes: number;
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
  role: "admin" | "operator" | "viewer";
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

// ========================================
// DASHBOARD
// ========================================
export interface DashboardStats {
  totalProveedores: number;
  totalSolicitudesPendientes: number;
  totalChequesGenerados: number;
  totalSolicitudesAnuladas: number;
  montoTotalPendiente: number;
  montoTotalGenerado: number;
  asientosContablesPendientes: number;
  asientosContablesEnviados: number;
  conceptosPagoActivos: number;
}

// Backward compatibility interface
export interface DashboardStatsLegacy {
  totalProviders: number;
  pendingRequests: number;
  generatedChecks: number;
  totalAmount: number;
  recentRequests: SolicitudChequeDto[];
  recentChecks: SolicitudChequeDto[];
}

// ========================================
// CREATE/UPDATE DTOs
// ========================================
export interface CreateSolicitudChequeDto {
  proveedorId: number;
  monto: number;
  cuentaContableProveedor: string;
  cuentaContableBanco: string;
}

export interface UpdateSolicitudChequeDto {
  id: number;
  monto: number;
  cuentaContableProveedor: string;
  cuentaContableBanco: string;
}

export interface CreateProveedorDto {
  nombre: string;
  tipoPersona: TipoPersona;
  cedulaRnc: string;
  balance: number;
  cuentaContableProveedor: string;
  estado: boolean;
}

export interface UpdateProveedorDto {
  id: number;
  nombre: string;
  tipoPersona: TipoPersona;
  cedulaRnc: string;
  balance: number;
  cuentaContableProveedor: string;
  estado: boolean;
}

export interface CreateConceptoPagoCommand {
  descripcion: string;
  estado: boolean;
}

export interface UpdateConceptoPagoCommand {
  id: number;
  descripcion: string;
  estado: boolean;
}

export interface CreateAsientoContableDto {
  fecha: string;
  cuentaContable: string;
  montoTotal: number;
  descripcion: string;
  numeroAsiento: string;
}

export interface GenerarAsientoContableDto {
  año: number;
  mes: number;
}

export interface GenerarChequeDto {
  solicitudId: number;
  numeroCheque?: string;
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
