# Implementation Plan

- [x] 1. Actualizar tipos TypeScript para coincidir con OpenAPI DTOs

  - Actualizar `src/types/index.ts` con tipos exactos de la API
  - Agregar enums `EstadoSolicitud` y `TipoPersona` según OpenAPI
  - Corregir interface `SolicitudChequeDto` con propiedades `numeroCheque` y `fechaGeneracionCheque`
  - _Requirements: 2.1, 2.2, 2.3_

- [x] 2. Corregir endpoint de consulta de cheques

  - [x] 2.1 Actualizar método `getChecks` en `src/services/api.ts`

    - Cambiar de `/api/Cheques` a `/api/Solicitudes?tieneChequeGenerado=true`
    - Implementar filtros correctos según parámetros del OpenAPI
    - Retornar tipo `SolicitudChequeDto[]` en lugar de `Check[]`
    - _Requirements: 1.1, 1.2_

  - [x] 2.2 Actualizar componente `CheckList.tsx`
    - Modificar para usar propiedades de `SolicitudChequeDto`
    - Cambiar `check.numeroCheque` por `solicitud.numeroCheque`
    - Usar `fechaGeneracionCheque` en lugar de `fechaEmision`
    - Actualizar filtros para usar parámetros correctos del API
    - _Requirements: 1.2, 1.3_

- [x] 3. Implementar endpoints adicionales del dashboard

  - [x] 3.1 Agregar métodos de dashboard en `src/services/api.ts`

    - Implementar `getDashboardMonthlyStats()` para `/api/Dashboard/monthly-stats`
    - Implementar `getDashboardTopProviders()` para `/api/Dashboard/top-proveedores`
    - Agregar manejo de errores específico para endpoints opcionales
    - _Requirements: 3.1, 3.2_

  - [x] 3.2 Actualizar componente `Dashboard.tsx`
    - Integrar llamadas a nuevos endpoints de estadísticas
    - Mostrar estadísticas mensuales en cards adicionales
    - Mostrar top proveedores en sección separada
    - Implementar fallback graceful si endpoints fallan
    - Corregir error de propiedad `numeroSolicitud` que no existe en `SolicitudChequeDto`
    - _Requirements: 3.1, 3.2, 3.3_

- [x] 4. Implementar filtro por fecha en asientos contables

  - [x] 4.1 Agregar método `getAccountingEntriesByDate` en `src/services/api.ts`

    - Implementar endpoint `/api/Asientos/por-fecha`
    - Manejar parámetro `fecha` en formato correcto
    - _Requirements: 4.1, 4.2_

  - [x] 4.2 Actualizar componente `AccountingList.tsx`
    - Agregar selector de fecha en filtros
    - Implementar llamada a endpoint por fecha cuando se selecciona
    - Mostrar resultados filtrados por fecha específica
    - _Requirements: 4.1, 4.2, 4.3_

- [x] 5. Implementar búsquedas avanzadas de proveedores

  - [x] 5.1 Agregar métodos de búsqueda en `src/services/api.ts`

    - Implementar `getProviderByCedula(cedula: string)` para `/api/Proveedores/por-cedula/{cedulaRnc}`
    - Implementar `getProvidersByType(tipo: TipoPersona)` para `/api/Proveedores/por-tipo/{tipoPersona}`
    - _Requirements: 6.1, 6.2_

  - [x] 5.2 Actualizar componente `ProviderList.tsx`
    - Agregar campo de búsqueda por cédula/RNC
    - Agregar filtro dropdown por tipo de persona usando enum `TipoPersona`
    - Implementar lógica de búsqueda que use los nuevos endpoints
    - _Requirements: 6.1, 6.2, 6.3_

- [ ] 6. Corregir manejo de estados y enums

  - [x] 6.1 Corregir enum values para coincidir con OpenAPI

    - Cambiar `EstadoSolicitud` enum de números (1,2,3) a strings ("Pendiente", "Anulada", "ChequeGenerado")
    - Cambiar `TipoPersona` enum de números (1,2) a strings ("Fisica", "Juridica")
    - Actualizar todos los componentes que usan estos enums
    - _Requirements: 5.1, 5.2, 5.3_

  - [ ] 6.2 Actualizar formularios para validación de enums
    - Modificar `CheckRequestForm.tsx` para usar `EstadoSolicitud`
    - Modificar `ProviderForm.tsx` para usar `TipoPersona`
    - Agregar validación client-side para valores de enum
    - _Requirements: 5.1, 5.2, 5.3_

- [x] 7. Mejorar manejo de errores específicos

  - [x] 7.1 Crear clases de error específicas

    - Crear `ApiError` class con propiedades para statusCode y validationErrors
    - Implementar parsing de errores de validación del API
    - Crear utility functions para formatear mensajes de error
    - _Requirements: 7.1, 7.2_

  - [x] 7.2 Actualizar componente `ApiError.tsx`

    - Mejorar display de errores de validación específicos
    - Mostrar errores por campo cuando estén disponibles
    - Distinguir entre tipos de error (red, servidor, validación)
    - _Requirements: 7.1, 7.2, 7.3_

  - [x] 7.3 Actualizar manejo de errores en todos los componentes
    - Implementar manejo específico de `ApiError` en lugar de `Error` genérico
    - Mostrar mensajes de error más descriptivos basados en respuesta del API
    - Agregar retry logic específico para errores de red
    - _Requirements: 7.1, 7.2, 7.3_

- [x] 8. Crear utility functions para mapeo de datos

  - Crear `src/utils/apiMappers.ts` con functions para convertir entre tipos internos y DTOs
  - Implementar type guards para verificar estructura de datos del API
  - Crear helpers para construir query parameters correctamente
  - _Requirements: 2.1, 2.2, 2.3_
