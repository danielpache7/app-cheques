# Requirements Document

## Introduction

Este documento especifica los requisitos para corregir las inconsistencias críticas entre el frontend del Sistema de Cheques y la API real, basándose en el análisis del OpenAPI specification. El objetivo es alinear completamente el frontend con los endpoints y tipos de datos reales de la API, excluyendo la funcionalidad de autenticación que permanecerá como mock para este proyecto universitario.

## Requirements

### Requirement 1: Corregir Endpoint de Consulta de Cheques

**User Story:** Como usuario del sistema, quiero consultar los cheques generados utilizando los endpoints correctos de la API, para que la aplicación funcione correctamente con el backend real.

#### Acceptance Criteria

1. WHEN el usuario accede a la sección de cheques THEN el sistema SHALL obtener los datos usando el endpoint `/api/Solicitudes` con filtro `tieneChequeGenerado=true`
2. WHEN se muestran los cheques THEN el sistema SHALL usar las propiedades correctas del DTO `SolicitudChequeDto` como `numeroCheque` y `fechaGeneracionCheque`
3. WHEN se aplican filtros de búsqueda THEN el sistema SHALL usar los parámetros correctos definidos en el OpenAPI para el endpoint `/api/Solicitudes`

### Requirement 2: Actualizar Tipos TypeScript

**User Story:** Como desarrollador, quiero que los tipos TypeScript coincidan exactamente con los DTOs del OpenAPI, para evitar errores de tipo y asegurar compatibilidad con la API.

#### Acceptance Criteria

1. WHEN se definen los tipos THEN el sistema SHALL usar las propiedades exactas de `SolicitudChequeDto`, `ConceptoPagoDto`, `ProveedorDto`, y `AsientoContableDto`
2. WHEN se accede a propiedades de objetos THEN el sistema SHALL usar nombres de propiedades que existan en los DTOs reales
3. WHEN se crean nuevos objetos THEN el sistema SHALL seguir la estructura definida en `CreateSolicitudChequeDto`, `UpdateSolicitudChequeDto`, etc.

### Requirement 3: Implementar Endpoints Adicionales del Dashboard

**User Story:** Como usuario, quiero ver estadísticas mensuales y top proveedores en el dashboard, para tener una vista más completa del sistema.

#### Acceptance Criteria

1. WHEN se carga el dashboard THEN el sistema SHALL consumir el endpoint `/api/Dashboard/monthly-stats`
2. WHEN se muestran estadísticas THEN el sistema SHALL consumir el endpoint `/api/Dashboard/top-proveedores`
3. WHEN hay errores en endpoints adicionales THEN el sistema SHALL mostrar el dashboard básico sin fallar

### Requirement 4: Mejorar Filtros de Asientos Contables

**User Story:** Como usuario, quiero filtrar asientos contables por fecha específica, para encontrar registros contables de períodos particulares.

#### Acceptance Criteria

1. WHEN el usuario selecciona una fecha THEN el sistema SHALL usar el endpoint `/api/Asientos/por-fecha`
2. WHEN se aplica el filtro por fecha THEN el sistema SHALL enviar el parámetro `fecha` en formato correcto
3. WHEN se muestran los resultados THEN el sistema SHALL mostrar solo los asientos de la fecha seleccionada

### Requirement 5: Corregir Manejo de Estados y Enums

**User Story:** Como usuario, quiero que los estados y tipos de datos se manejen correctamente según la API, para evitar inconsistencias en la interfaz.

#### Acceptance Criteria

1. WHEN se muestran estados de solicitudes THEN el sistema SHALL usar los valores exactos del enum `EstadoSolicitud`
2. WHEN se selecciona tipo de persona THEN el sistema SHALL usar los valores del enum `TipoPersona`
3. WHEN se crean o actualizan registros THEN el sistema SHALL enviar los valores de enum correctos a la API

### Requirement 6: Implementar Endpoints Faltantes de Proveedores

**User Story:** Como usuario, quiero buscar proveedores por cédula/RNC y filtrar por tipo de persona, para encontrar proveedores específicos más fácilmente.

#### Acceptance Criteria

1. WHEN el usuario busca por cédula/RNC THEN el sistema SHALL usar el endpoint `/api/Proveedores/por-cedula/{cedulaRnc}`
2. WHEN se filtra por tipo de persona THEN el sistema SHALL usar el endpoint `/api/Proveedores/por-tipo/{tipoPersona}`
3. WHEN se implementan estas búsquedas THEN el sistema SHALL mostrar los resultados en la interfaz existente

### Requirement 7: Mejorar Manejo de Errores Específicos

**User Story:** Como usuario, quiero recibir mensajes de error específicos y útiles cuando algo falla, para entender qué está pasando y cómo solucionarlo.

#### Acceptance Criteria

1. WHEN la API retorna errores específicos THEN el sistema SHALL mostrar mensajes de error descriptivos basados en la respuesta
2. WHEN hay errores de validación THEN el sistema SHALL mostrar qué campos específicos tienen problemas
3. WHEN hay errores de conexión THEN el sistema SHALL distinguir entre errores de red, servidor no disponible, y errores de datos