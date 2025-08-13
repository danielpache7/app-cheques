import React from 'react';
import { AlertCircle, RefreshCw, Wifi, Server, Shield, Search } from 'lucide-react';
import { ApiError as ApiErrorClass, formatApiError, getValidationErrors, isRetryableError } from '../../utils/apiErrors';

interface ApiErrorProps {
  error: string | Error | ApiErrorClass;
  onRetry?: () => void;
  title?: string;
}

const ApiError: React.FC<ApiErrorProps> = ({ 
  error, 
  onRetry, 
  title = "Error al cargar datos" 
}) => {
  const errorMessage = formatApiError(error);
  const validationErrors = getValidationErrors(error);
  const canRetry = isRetryableError(error);
  
  // Determine icon and color based on error type
  let icon = AlertCircle;
  let colorClasses = "bg-red-50 border-red-200 text-red-400";
  let textClasses = "text-red-800 text-red-700";
  let buttonClasses = "bg-red-100 hover:bg-red-200 text-red-800";
  
  if (error instanceof ApiErrorClass) {
    if (error.isNetworkError()) {
      icon = Wifi;
      colorClasses = "bg-orange-50 border-orange-200 text-orange-400";
      textClasses = "text-orange-800 text-orange-700";
      buttonClasses = "bg-orange-100 hover:bg-orange-200 text-orange-800";
    } else if (error.isServerError()) {
      icon = Server;
      colorClasses = "bg-red-50 border-red-200 text-red-400";
      textClasses = "text-red-800 text-red-700";
      buttonClasses = "bg-red-100 hover:bg-red-200 text-red-800";
    } else if (error.isUnauthorizedError() || error.isForbiddenError()) {
      icon = Shield;
      colorClasses = "bg-yellow-50 border-yellow-200 text-yellow-400";
      textClasses = "text-yellow-800 text-yellow-700";
      buttonClasses = "bg-yellow-100 hover:bg-yellow-200 text-yellow-800";
    } else if (error.isNotFoundError()) {
      icon = Search;
      colorClasses = "bg-blue-50 border-blue-200 text-blue-400";
      textClasses = "text-blue-800 text-blue-700";
      buttonClasses = "bg-blue-100 hover:bg-blue-200 text-blue-800";
    }
  }
  
  const Icon = icon;
  const [titleColor, messageColor] = textClasses.split(' ');

  return (
    <div className={`${colorClasses} rounded-lg p-6`}>
      <div className="flex">
        <div className="flex-shrink-0">
          <Icon className={`h-5 w-5 ${colorClasses.split(' ')[2]}`} />
        </div>
        <div className="ml-3 flex-1">
          <h3 className={`text-sm font-medium ${titleColor}`}>
            {title}
          </h3>
          <div className={`mt-2 text-sm ${messageColor}`}>
            <p>{errorMessage}</p>
            
            {/* Show validation errors if available */}
            {validationErrors && (
              <div className="mt-3">
                <p className="font-medium mb-2">Errores de validación:</p>
                <ul className="list-disc list-inside space-y-1">
                  {Object.entries(validationErrors).map(([field, messages]) => (
                    <li key={field}>
                      <span className="font-medium">{field}:</span> {messages.join(', ')}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          
          {/* Show retry button only for retryable errors or if explicitly provided */}
          {onRetry && (canRetry || !(error instanceof ApiErrorClass)) && (
            <div className="mt-4">
              <button
                onClick={onRetry}
                className={`inline-flex items-center space-x-2 ${buttonClasses} px-4 py-2 rounded-md text-sm font-medium transition-colors`}
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reintentar</span>
              </button>
            </div>
          )}
          
          {/* Show additional help for specific error types */}
          {error instanceof ApiErrorClass && error.isNetworkError() && (
            <div className={`mt-3 text-xs ${messageColor}`}>
              <p>💡 Verifique su conexión a internet y que el servidor esté ejecutándose en {new URL(window.location.href).protocol}//{new URL(window.location.href).hostname}:5257</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApiError;