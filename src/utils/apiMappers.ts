// ========================================
// API DATA MAPPERS AND UTILITIES
// ========================================

import { 
  EstadoSolicitud, 
  TipoPersona, 
  SolicitudChequeDto, 
  ProveedorDto, 
  ConceptoPagoDto,
  CheckRequest,
  AsientoContableDto,
  AccountingEntry 
} from '../types';

// ========================================
// TYPE GUARDS
// ========================================

export function isSolicitudChequeDto(obj: any): obj is SolicitudChequeDto {
  return obj && 
    typeof obj.id === 'number' &&
    typeof obj.proveedorId === 'number' &&
    typeof obj.monto === 'number' &&
    typeof obj.fechaRegistro === 'string' &&
    (typeof obj.estado === 'string' || typeof obj.estado === 'number') &&
    typeof obj.cuentaContableProveedor === 'string' &&
    typeof obj.cuentaContableBanco === 'string';
}

export function isProveedorDto(obj: any): obj is ProveedorDto {
  return obj && 
    typeof obj.id === 'number' &&
    typeof obj.nombre === 'string' &&
    typeof obj.cedulaRnc === 'string' &&
    typeof obj.balance === 'number' &&
    (typeof obj.tipoPersona === 'string' || typeof obj.tipoPersona === 'number');
}

export function isConceptoPagoDto(obj: any): obj is ConceptoPagoDto {
  return obj && 
    typeof obj.id === 'number' &&
    typeof obj.descripcion === 'string' &&
    typeof obj.estado === 'boolean';
}

export function isValidEstadoSolicitud(value: any): value is EstadoSolicitud {
  return Object.values(EstadoSolicitud).includes(value);
}

export function isValidTipoPersona(value: any): value is TipoPersona {
  return Object.values(TipoPersona).includes(value);
}

// ========================================
// ENUM CONVERTERS
// ========================================

export function normalizeEstadoSolicitud(estado: any): EstadoSolicitud {
  // Handle both string and number values from API
  if (typeof estado === 'string') {
    if (isValidEstadoSolicitud(estado)) {
      return estado;
    }
  }
  
  // Legacy number to string conversion based on your data
  if (typeof estado === 'number') {
    switch (estado) {
      case 0: return EstadoSolicitud.Pendiente; // 0 = Pendiente (nuevo)
      case 1: return EstadoSolicitud.Pendiente; // 1 = Pendiente (en proceso)
      case 2: return EstadoSolicitud.Anulada;   // 2 = Anulada
      case 3: return EstadoSolicitud.ChequeGenerado; // 3 = ChequeGenerado
      default: return EstadoSolicitud.Pendiente;
    }
  }
  
  return EstadoSolicitud.Pendiente;
}

export function normalizeTipoPersona(tipo: any): TipoPersona {
  // Handle both string and number values from API
  if (typeof tipo === 'string') {
    if (isValidTipoPersona(tipo)) {
      return tipo;
    }
  }
  
  // Legacy number to string conversion
  if (typeof tipo === 'number') {
    switch (tipo) {
      case 1: return TipoPersona.Fisica;
      case 2: return TipoPersona.Juridica;
      default: return TipoPersona.Fisica;
    }
  }
  
  return TipoPersona.Fisica;
}

// ========================================
// DTO NORMALIZERS
// ========================================

export function normalizeSolicitudChequeDto(dto: any): SolicitudChequeDto {
  if (!isSolicitudChequeDto(dto)) {
    throw new Error('Invalid SolicitudChequeDto structure');
  }
  
  return {
    ...dto,
    estado: normalizeEstadoSolicitud(dto.estado),
    proveedor: dto.proveedor ? normalizeProveedorDto(dto.proveedor) : undefined,
    concepto: dto.concepto ? normalizeConceptoPagoDto(dto.concepto) : undefined,
  };
}

// ========================================
// BACKWARD COMPATIBILITY MAPPERS
// ========================================

export function mapSolicitudToCheckRequest(dto: SolicitudChequeDto): CheckRequest {
  const normalizedDto = normalizeSolicitudChequeDto(dto);
  
  return {
    id: normalizedDto.id,
    numeroSolicitud: `SOL-${normalizedDto.id.toString().padStart(6, '0')}`,
    proveedorId: normalizedDto.proveedorId,
    proveedorNombre: normalizedDto.proveedorNombre,
    proveedor: normalizedDto.proveedor,
    monto: normalizedDto.monto,
    fechaSolicitud: normalizedDto.fechaRegistro,
    fechaCreacion: normalizedDto.fechaRegistro,
    estado: normalizedDto.estado as 'Pendiente' | 'Anulada' | 'ChequeGenerado',
    estadoDescripcion: normalizedDto.estadoDescripcion,
    conceptoId: normalizedDto.conceptoId,
    concepto: normalizedDto.concepto,
    cuentaContableProveedor: normalizedDto.cuentaContableProveedor,
    cuentaContableBanco: normalizedDto.cuentaContableBanco,
    descripcion: normalizedDto.descripcion,
    numeroCheque: normalizedDto.numeroCheque,
    fechaGeneracionCheque: normalizedDto.fechaGeneracionCheque,
    fechaModificacion: normalizedDto.fechaModificacion,
  };
}

export function mapSolicitudArrayToCheckRequests(dtos: any[]): CheckRequest[] {
  return dtos
    .filter(dto => isSolicitudChequeDto(dto))
    .map(dto => mapSolicitudToCheckRequest(dto));
}

// ========================================
// ASIENTOS CONTABLES MAPPERS
// ========================================

export function isAsientoContableDto(obj: any): obj is AsientoContableDto {
  return obj && 
    typeof obj.id === 'number' &&
    typeof obj.fecha === 'string' &&
    typeof obj.cuentaContable === 'string' &&
    typeof obj.montoTotal === 'number' &&
    typeof obj.numeroAsiento === 'string' &&
    typeof obj.enviado === 'boolean';
}

export function mapAsientoToAccountingEntry(dto: AsientoContableDto): AccountingEntry {
  if (!isAsientoContableDto(dto)) {
    throw new Error('Invalid AsientoContableDto structure');
  }
  
  // Extract year and month from fecha
  const fecha = new Date(dto.fecha);
  const año = fecha.getFullYear();
  const mes = fecha.getMonth() + 1; // JavaScript months are 0-based
  
  // Create mock detalles since the API doesn't provide them
  const detalles = [
    {
      id: dto.id * 2 - 1,
      codigoCuenta: dto.cuentaContable,
      nombreCuenta: `Cuenta ${dto.cuentaContable}`,
      montoDebito: dto.montoTotal,
      montoCredito: 0,
      descripcion: dto.descripcion
    },
    {
      id: dto.id * 2,
      codigoCuenta: '110101', // Default bank account
      nombreCuenta: 'Banco - Cuenta Corriente',
      montoDebito: 0,
      montoCredito: dto.montoTotal,
      descripcion: 'Salida de efectivo'
    }
  ];
  
  const estado = dto.enviado ? 'Enviado' : 'PorEnviar';
  console.log(`🔍 Mapping asiento ${dto.id}: enviado=${dto.enviado} → estado=${estado}`);
  
  return {
    id: dto.id,
    numeroAsiento: dto.numeroAsiento,
    fecha: dto.fecha,
    descripcion: dto.descripcion,
    montoTotal: dto.montoTotal,
    detalles: detalles,
    estado: estado,
    año: año,
    mes: mes,
    fechaCreacion: dto.fechaCreacion,
    fechaModificacion: dto.fechaEnvio || null
  };
}

export function mapAsientoArrayToAccountingEntries(dtos: any[]): AccountingEntry[] {
  return dtos
    .filter(dto => isAsientoContableDto(dto))
    .map(dto => mapAsientoToAccountingEntry(dto));
}

export function normalizeProveedorDto(dto: any): ProveedorDto {
  if (!isProveedorDto(dto)) {
    throw new Error('Invalid ProveedorDto structure');
  }
  
  return {
    ...dto,
    tipoPersona: normalizeTipoPersona(dto.tipoPersona),
  };
}

export function normalizeConceptoPagoDto(dto: any): ConceptoPagoDto {
  if (!isConceptoPagoDto(dto)) {
    throw new Error('Invalid ConceptoPagoDto structure');
  }
  
  return dto;
}

// ========================================
// QUERY PARAMETER BUILDERS
// ========================================

export function buildQueryParams(params: Record<string, any>): string {
  const searchParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      // Handle arrays
      if (Array.isArray(value)) {
        value.forEach(item => searchParams.append(key, String(item)));
      } else {
        searchParams.append(key, String(value));
      }
    }
  });
  
  return searchParams.toString();
}

export interface SolicitudFilters {
  proveedorId?: number;
  estado?: EstadoSolicitud | string;
  fechaInicio?: string;
  fechaFin?: string;
  montoMinimo?: number;
  montoMaximo?: number;
  cuentaContable?: string;
  tieneChequeGenerado?: boolean;
}

export function buildSolicitudQueryParams(filters: SolicitudFilters): string {
  const params: Record<string, any> = {};
  
  if (filters.proveedorId) params.proveedorId = filters.proveedorId;
  if (filters.estado) params.estado = filters.estado;
  if (filters.fechaInicio) params.fechaInicio = filters.fechaInicio;
  if (filters.fechaFin) params.fechaFin = filters.fechaFin;
  if (filters.montoMinimo) params.montoMinimo = filters.montoMinimo;
  if (filters.montoMaximo) params.montoMaximo = filters.montoMaximo;
  if (filters.cuentaContable) params.cuentaContable = filters.cuentaContable;
  if (filters.tieneChequeGenerado !== undefined) params.tieneChequeGenerado = filters.tieneChequeGenerado;
  
  return buildQueryParams(params);
}

export interface ProveedorFilters {
  soloActivos?: boolean;
  tipoPersona?: TipoPersona | string;
  search?: string;
}

export function buildProveedorQueryParams(filters: ProveedorFilters): string {
  const params: Record<string, any> = {};
  
  if (filters.soloActivos !== undefined) params.soloActivos = filters.soloActivos;
  if (filters.tipoPersona) params.tipoPersona = filters.tipoPersona;
  if (filters.search) params.search = filters.search;
  
  return buildQueryParams(params);
}

// ========================================
// DATA VALIDATION HELPERS
// ========================================

export function validateSolicitudData(data: Partial<SolicitudChequeDto>): string[] {
  const errors: string[] = [];
  
  if (!data.proveedorId || data.proveedorId <= 0) {
    errors.push('Debe seleccionar un proveedor válido');
  }
  
  if (!data.monto || data.monto <= 0) {
    errors.push('El monto debe ser mayor a cero');
  }
  
  if (!data.cuentaContableProveedor?.trim()) {
    errors.push('La cuenta contable del proveedor es requerida');
  }
  
  if (!data.cuentaContableBanco?.trim()) {
    errors.push('La cuenta contable del banco es requerida');
  }
  
  return errors;
}

export function validateProveedorData(data: Partial<ProveedorDto>): string[] {
  const errors: string[] = [];
  
  if (!data.nombre?.trim()) {
    errors.push('El nombre es requerido');
  }
  
  if (!data.cedulaRnc?.trim()) {
    errors.push('La cédula/RNC es requerida');
  }
  
  if (!data.tipoPersona) {
    errors.push('Debe seleccionar el tipo de persona');
  }
  
  if (!data.cuentaContableProveedor?.trim()) {
    errors.push('La cuenta contable es requerida');
  }
  
  if (data.balance !== undefined && data.balance < 0) {
    errors.push('El balance no puede ser negativo');
  }
  
  return errors;
}

export function validateConceptoData(data: Partial<ConceptoPagoDto>): string[] {
  const errors: string[] = [];
  
  if (!data.descripcion?.trim()) {
    errors.push('La descripción es requerida');
  }
  
  if (data.descripcion && data.descripcion.length > 200) {
    errors.push('La descripción no puede exceder 200 caracteres');
  }
  
  return errors;
}

// ========================================
// FORMATTING HELPERS
// ========================================

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('es-DO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString('es-DO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatEstadoSolicitud(estado: EstadoSolicitud): string {
  switch (estado) {
    case EstadoSolicitud.Pendiente:
      return 'Pendiente';
    case EstadoSolicitud.Anulada:
      return 'Anulada';
    case EstadoSolicitud.ChequeGenerado:
      return 'Cheque Generado';
    default:
      return 'Desconocido';
  }
}

export function formatTipoPersona(tipo: TipoPersona): string {
  switch (tipo) {
    case TipoPersona.Fisica:
      return 'Persona Física';
    case TipoPersona.Juridica:
      return 'Persona Jurídica';
    default:
      return 'Desconocido';
  }
}