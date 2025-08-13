# Design Document

## Overview

Este documento describe el diseño técnico para corregir las inconsistencias entre el frontend del Sistema de Cheques y la API real. El diseño se enfoca en alinear completamente los tipos de datos, endpoints, y funcionalidades con la especificación OpenAPI, manteniendo la funcionalidad de autenticación como mock para el proyecto universitario.

## Architecture

### Current State Analysis
- Frontend usa endpoints incorrectos (ej: `/api/Cheques` que no existe)
- Tipos TypeScript no coinciden con DTOs del OpenAPI
- Propiedades de objetos usan nombres incorrectos
- Endpoints adicionales disponibles no se utilizan

### Target State
- Todos los endpoints alineados con OpenAPI specification
- Tipos TypeScript que reflejan exactamente los DTOs de la API
- Funcionalidades completas utilizando todos los endpoints disponibles
- Manejo de errores mejorado y específico

## Components and Interfaces

### 1. Type System Redesign

#### Updated TypeScript Interfaces
Basado en el análisis del OpenAPI, necesitamos actualizar los tipos para que coincidan exactamente:

```typescript
// Actualizar src/types/index.ts
export interface SolicitudChequeDto {
  id: number;
  numeroSolicitud: string;
  proveedorId: number;
  proveedor?: ProveedorDto;
  conceptoId?: number;
  concepto?: ConceptoPagoDto;
  monto: number;
  fechaSolicitud: string;
  estado: EstadoSolicitud;
  cuentaContableProveedor: string;
  cuentaContableBanco: string;
  descripcion?: string;
  numeroCheque?: string;
  fechaGeneracionCheque?: string;
  fechaCreacion: string;
  fechaModificacion?: string;
}

export enum EstadoSolicitud {
  Pendiente = 'Pendiente',
  Anulada = 'Anulada', 
  ChequeGenerado = 'ChequeGenerado'
}

export enum TipoPersona {
  Fisica = 'Fisica',
  Juridica = 'Juridica'
}
```

### 2. API Service Refactoring

#### Endpoint Corrections
- **Cheques**: Eliminar `/api/Cheques`, usar `/api/Solicitudes?tieneChequeGenerado=true`
- **Dashboard**: Agregar endpoints `monthly-stats` y `top-proveedores`
- **Asientos**: Implementar filtro por fecha usando `/api/Asientos/por-fecha`
- **Proveedores**: Implementar búsqueda por cédula y filtro por tipo

#### New API Methods Structure
```typescript
// Corregir método de cheques
async getGeneratedChecks(filters: CheckFilters) {
  return this.request(`/api/Solicitudes?tieneChequeGenerado=true&${buildQueryParams(filters)}`);
}

// Nuevos métodos de dashboard
async getDashboardMonthlyStats() {
  return this.request('/api/Dashboard/monthly-stats');
}

async getDashboardTopProviders() {
  return this.request('/api/Dashboard/top-proveedores');
}

// Nuevos métodos de proveedores
async getProviderByCedula(cedula: string) {
  return this.request(`/api/Proveedores/por-cedula/${cedula}`);
}

async getProvidersByType(tipo: TipoPersona) {
  return this.request(`/api/Proveedores/por-tipo/${tipo}`);
}

// Método de asientos por fecha
async getAccountingEntriesByDate(fecha: string) {
  return this.request(`/api/Asientos/por-fecha?fecha=${fecha}`);
}
```

### 3. Component Updates

#### CheckList Component Redesign
- Cambiar de usar endpoint `/api/Cheques` a `/api/Solicitudes` con filtro
- Actualizar propiedades para usar `numeroCheque` y `fechaGeneracionCheque` de `SolicitudChequeDto`
- Implementar filtros correctos según OpenAPI parameters

#### Dashboard Component Enhancement
- Integrar estadísticas mensuales y top proveedores
- Manejar errores gracefully si endpoints adicionales fallan
- Mostrar datos adicionales en cards separados

#### Provider Components Enhancement
- Agregar búsqueda por cédula/RNC
- Implementar filtro por tipo de persona
- Usar enums correctos para TipoPersona

#### Accounting Components Enhancement
- Agregar filtro por fecha específica
- Implementar endpoint `/api/Asientos/por-fecha`
- Mejorar interfaz de filtros

## Data Models

### Request/Response Flow Corrections

#### Check Queries (Corrected)
```
Frontend Request: GET /api/Solicitudes?tieneChequeGenerado=true&proveedorId=1&estado=ChequeGenerado
API Response: SolicitudChequeDto[] with numeroCheque and fechaGeneracionCheque populated
Frontend Display: Use numeroCheque, fechaGeneracionCheque, monto from SolicitudChequeDto
```

#### Dashboard Data Flow (Enhanced)
```
Frontend Requests:
- GET /api/Dashboard/stats (existing)
- GET /api/Dashboard/monthly-stats (new)
- GET /api/Dashboard/top-proveedores (new)

Frontend Display: Combine all data sources with fallback handling
```

### DTO Mapping Strategy
- Crear utility functions para mapear entre tipos internos y DTOs
- Implementar validation helpers para enums
- Agregar type guards para verificar estructura de datos

## Error Handling

### Specific Error Types
```typescript
interface ApiErrorResponse {
  message: string;
  errors?: Record<string, string[]>;
  statusCode: number;
}

class ApiError extends Error {
  constructor(
    public statusCode: number,
    public apiMessage: string,
    public validationErrors?: Record<string, string[]>
  ) {
    super(apiMessage);
  }
}
```

### Error Handling Strategy
1. **Network Errors**: Mostrar mensaje de conectividad
2. **Validation Errors**: Mostrar errores específicos por campo
3. **Server Errors**: Mostrar mensaje del servidor con código de estado
4. **Not Found**: Manejar recursos no encontrados específicamente

## Testing Strategy

### Unit Tests
- Probar nuevos métodos de API service
- Verificar mapeo correcto de DTOs
- Validar manejo de errores específicos

### Integration Tests
- Probar flujo completo de consulta de cheques
- Verificar integración con endpoints de dashboard
- Probar filtros y búsquedas avanzadas

### Component Tests
- Verificar que componentes usen propiedades correctas
- Probar estados de carga y error
- Validar filtros y búsquedas en UI

## Migration Plan

### Phase 1: Core Fixes
1. Actualizar tipos TypeScript
2. Corregir endpoint de cheques
3. Actualizar propiedades en componentes

### Phase 2: Enhanced Features
1. Implementar endpoints adicionales de dashboard
2. Agregar búsquedas avanzadas de proveedores
3. Implementar filtro por fecha en asientos

### Phase 3: Polish
1. Mejorar manejo de errores
2. Agregar tests
3. Optimizar performance

## Implementation Notes

### Backward Compatibility
- Mantener interfaces existentes donde sea posible
- Usar optional chaining para nuevas propiedades
- Implementar fallbacks para endpoints que puedan fallar

### Performance Considerations
- Implementar caching para datos de proveedores y conceptos
- Usar debouncing para búsquedas
- Lazy loading para datos de dashboard adicionales

### Code Organization
- Mantener separación clara entre tipos, servicios y componentes
- Usar barrel exports para mejor organización
- Implementar utility functions reutilizables