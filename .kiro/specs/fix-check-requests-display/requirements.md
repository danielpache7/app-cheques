# Requirements Document

## Introduction

El sistema está recibiendo correctamente los datos de solicitudes de cheques desde la API (como se confirma por los logs en consola), pero estos datos no se están renderizando en la interfaz de usuario. Los usuarios necesitan poder visualizar las solicitudes de cheques que se crean y las existentes en una tabla funcional.

## Requirements

### Requirement 1

**User Story:** Como usuario del sistema, quiero ver todas las solicitudes de cheques en una tabla en la pantalla, para poder revisar y gestionar las solicitudes existentes.

#### Acceptance Criteria

1. WHEN el componente CheckRequestList se carga THEN el sistema SHALL mostrar todas las solicitudes de cheques en una tabla visible
2. WHEN los datos se obtienen correctamente de la API THEN el sistema SHALL renderizar cada solicitud como una fila en la tabla
3. WHEN no hay solicitudes THEN el sistema SHALL mostrar un mensaje indicando que no hay solicitudes disponibles
4. WHEN hay un error al cargar las solicitudes THEN el sistema SHALL mostrar un mensaje de error apropiado

### Requirement 2

**User Story:** Como usuario, quiero que la tabla de solicitudes muestre toda la información relevante de cada solicitud, para poder identificar y gestionar cada una correctamente.

#### Acceptance Criteria

1. WHEN se muestra una solicitud THEN el sistema SHALL mostrar el ID, proveedor, monto, fecha de registro y estado
2. WHEN el estado es numérico THEN el sistema SHALL convertirlo a texto descriptivo (0=Pendiente, 1=Aprobada, 2=Anulada)
3. WHEN se muestra el monto THEN el sistema SHALL formatearlo como moneda
4. WHEN se muestra la fecha THEN el sistema SHALL formatearla de manera legible

### Requirement 3

**User Story:** Como desarrollador, quiero que el componente maneje correctamente los estados de carga y error, para proporcionar una experiencia de usuario consistente.

#### Acceptance Criteria

1. WHEN los datos están cargando THEN el sistema SHALL mostrar un indicador de carga
2. WHEN ocurre un error de red THEN el sistema SHALL mostrar el componente ApiError apropiado
3. WHEN los datos se cargan exitosamente THEN el sistema SHALL ocultar el indicador de carga y mostrar la tabla
4. WHEN se actualiza la lista THEN el sistema SHALL refrescar los datos automáticamente