// ========================================
// API ERROR CLASSES
// ========================================

export interface ApiErrorResponse {
  message: string;
  errors?: Record<string, string[]>;
  statusCode: number;
  details?: any;
}

export class ApiError extends Error {
  public statusCode: number;
  public apiMessage: string;
  public validationErrors?: Record<string, string[]>;
  public details?: any;

  constructor(
    statusCode: number,
    apiMessage: string,
    validationErrors?: Record<string, string[]>,
    details?: any
  ) {
    super(apiMessage);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.apiMessage = apiMessage;
    this.validationErrors = validationErrors;
    this.details = details;
  }

  static fromResponse(response: Response, data?: any): ApiError {
    const statusCode = response.status;
    let message = `Error del servidor (${statusCode})`;
    let validationErrors: Record<string, string[]> | undefined;
    
    if (data) {
      if (typeof data === 'string') {
        message = data;
      } else if (data.message) {
        message = data.message;
      } else if (data.title) {
        message = data.title;
      }
      
      if (data.errors) {
        validationErrors = data.errors;
      }
    }

    return new ApiError(statusCode, message, validationErrors, data);
  }

  isNetworkError(): boolean {
    return this.statusCode === 0 || this.message.includes('network') || this.message.includes('fetch');
  }

  isServerError(): boolean {
    return this.statusCode >= 500;
  }

  isClientError(): boolean {
    return this.statusCode >= 400 && this.statusCode < 500;
  }

  isValidationError(): boolean {
    return this.statusCode === 400 && !!this.validationErrors;
  }

  isNotFoundError(): boolean {
    return this.statusCode === 404;
  }

  isUnauthorizedError(): boolean {
    return this.statusCode === 401;
  }

  isForbiddenError(): boolean {
    return this.statusCode === 403;
  }
}

// ========================================
// ERROR FORMATTING UTILITIES
// ========================================

export function formatApiError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.isNetworkError()) {
      return 'Error de conexión. Verifique su conexión a internet y que el servidor esté disponible.';
    }
    
    if (error.isValidationError() && error.validationErrors) {
      const validationMessages = Object.entries(error.validationErrors)
        .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
        .join('; ');
      return `Errores de validación: ${validationMessages}`;
    }
    
    if (error.isNotFoundError()) {
      return 'El recurso solicitado no fue encontrado.';
    }
    
    if (error.isUnauthorizedError()) {
      return 'No tiene autorización para realizar esta acción.';
    }
    
    if (error.isForbiddenError()) {
      return 'No tiene permisos para acceder a este recurso.';
    }
    
    if (error.isServerError()) {
      return `Error interno del servidor: ${error.apiMessage}`;
    }
    
    return error.apiMessage;
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return 'Error desconocido';
}

export function getValidationErrors(error: unknown): Record<string, string[]> | null {
  if (error instanceof ApiError && error.validationErrors) {
    return error.validationErrors;
  }
  return null;
}

export function isRetryableError(error: unknown): boolean {
  if (error instanceof ApiError) {
    // Retry network errors and server errors (5xx)
    return error.isNetworkError() || error.isServerError();
  }
  return false;
}