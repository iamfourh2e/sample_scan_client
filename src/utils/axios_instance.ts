import axios, { AxiosError } from "axios";
import type {
    AxiosInstance,
    AxiosRequestConfig,
    AxiosResponse,
    InternalAxiosRequestConfig,
} from "axios";

// Custom error types
export interface ApiErrorResponse {
    message: string;
    code?: string;
    details?: any;
    status?: number;
}

export class CustomApiError extends Error {
    public status: number;
    public code?: string;
    public details?: any;
    public response?: AxiosResponse;

    constructor(
        message: string,
        status: number = 500,
        code?: string,
        details?: any,
        response?: AxiosResponse,
    ) {
        super(message);
        this.name = "CustomApiError";
        this.status = status;
        this.code = code;
        this.details = details;
        this.response = response;
    }
}

// Configuration interface
interface ApiConfig {
    baseURL: string;
    timeout?: number;
    withCredentials?: boolean;
    headers?: Record<string, string>;
}

// Default configuration
const defaultConfig: ApiConfig = {
    baseURL: "http://localhost:8080",
    timeout: 10000,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
};

// Create axios instance
const createAxiosInstance = (
    config: ApiConfig = defaultConfig,
): AxiosInstance => {
    const instance = axios.create({
        baseURL: config.baseURL,
        timeout: config.timeout,
        withCredentials: config.withCredentials,
        headers: config.headers,
    });

    // Request interceptor
    instance.interceptors.request.use(
        (config: InternalAxiosRequestConfig) => {
            // Add auth token if available
            const token =
                localStorage.getItem("authToken") ||
                sessionStorage.getItem("authToken");
            if (token && config.headers) {
                config.headers.Authorization = `Bearer ${token}`;
            }

            // Log request in development
            if (import.meta.env.DEV) {
                console.log("🚀 API Request:", {
                    method: config.method?.toUpperCase(),
                    url: config.url,
                    baseURL: config.baseURL,
                    data: config.data,
                    params: config.params,
                });
            }

            return config;
        },
        (error: AxiosError) => {
            console.error("❌ Request Error:", error);
            return Promise.reject(error);
        },
    );

    // Response interceptor
    instance.interceptors.response.use(
        (response: AxiosResponse) => {
            // Log response in development
            if (import.meta.env.DEV) {
                console.log("✅ API Response:", {
                    status: response.status,
                    statusText: response.statusText,
                    url: response.config.url,
                    data: response.data,
                });
            }

            return response;
        },
        (error: AxiosError) => {
            return handleApiError(error);
        },
    );

    return instance;
};

// Enhanced error handler
const handleApiError = (error: AxiosError): Promise<never> => {
    let customError: CustomApiError;

    if (error.response) {
        // Server responded with error status
        const { status, statusText, data } = error.response;
        const errorData = data as any;

        customError = new CustomApiError(
            errorData?.message || statusText || "An error occurred",
            status,
            errorData?.code,
            errorData?.details || errorData,
            error.response,
        );

        // Handle specific HTTP status codes
        switch (status) {
            case 400:
                console.error("🔴 Bad Request:", errorData);
                break;
            case 401:
                console.error("🔐 Unauthorized - redirecting to login");
                // Clear auth tokens
                localStorage.removeItem("authToken");
                sessionStorage.removeItem("authToken");
                // Optionally redirect to login
                // window.location.href = '/login';
                break;
            case 403:
                console.error("🚫 Forbidden:", errorData);
                break;
            case 404:
                console.error("🔍 Not Found:", errorData);
                break;
            case 422:
                console.error("📝 Validation Error:", errorData);
                break;
            case 429:
                console.error("⏰ Too Many Requests:", errorData);
                break;
            case 500:
                console.error("💥 Internal Server Error:", errorData);
                break;
            case 502:
                console.error("🔧 Bad Gateway:", errorData);
                break;
            case 503:
                console.error("⚠️ Service Unavailable:", errorData);
                break;
            default:
                console.error(`🚨 HTTP ${status}:`, errorData);
        }
    } else if (error.request) {
        // Network error - no response received
        customError = new CustomApiError(
            "Network error - unable to connect to server",
            0,
            "NETWORK_ERROR",
            {
                message:
                    "Please check your internet connection and ensure the server is running",
                originalError: error.message,
            },
        );
        console.error("🌐 Network Error:", customError.details);
    } else {
        // Something else happened
        customError = new CustomApiError(
            error.message || "An unexpected error occurred",
            0,
            "UNKNOWN_ERROR",
            { originalError: error.message },
        );
        console.error("❓ Unknown Error:", error.message);
    }

    return Promise.reject(customError);
};

// Create the main axios instance
export const apiClient: AxiosInstance = createAxiosInstance();

// Utility functions for common operations
export const apiUtils = {
    // Health check
    healthCheck: async (): Promise<{ status: string; timestamp?: string }> => {
        try {
            const response = await apiClient.get("/v1/health");
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Generic GET request
    get: async <T = any>(
        url: string,
        config?: AxiosRequestConfig,
    ): Promise<T> => {
        const response = await apiClient.get<T>(url, config);
        return response.data;
    },

    // Generic POST request
    post: async <T = any, D = any>(
        url: string,
        data?: D,
        config?: AxiosRequestConfig,
    ): Promise<T> => {
        const response = await apiClient.post<T>(url, data, config);
        return response.data;
    },

    // Generic PUT request
    put: async <T = any, D = any>(
        url: string,
        data?: D,
        config?: AxiosRequestConfig,
    ): Promise<T> => {
        const response = await apiClient.put<T>(url, data, config);
        return response.data;
    },

    // Generic PATCH request
    patch: async <T = any, D = any>(
        url: string,
        data?: D,
        config?: AxiosRequestConfig,
    ): Promise<T> => {
        const response = await apiClient.patch<T>(url, data, config);
        return response.data;
    },

    // Generic DELETE request
    delete: async <T = any>(
        url: string,
        config?: AxiosRequestConfig,
    ): Promise<T> => {
        const response = await apiClient.delete<T>(url, config);
        return response.data;
    },

    // Upload file
    uploadFile: async (
        url: string,
        file: File,
        onProgress?: (progress: number) => void,
    ): Promise<any> => {
        const formData = new FormData();
        formData.append("file", file);

        return apiClient.post(url, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
            onUploadProgress: (progressEvent) => {
                if (onProgress && progressEvent.total) {
                    const progress = Math.round(
                        (progressEvent.loaded * 100) / progressEvent.total,
                    );
                    onProgress(progress);
                }
            },
        });
    },

    // Set auth token
    setAuthToken: (token: string): void => {
        localStorage.setItem("authToken", token);
        apiClient.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    },

    // Clear auth token
    clearAuthToken: (): void => {
        localStorage.removeItem("authToken");
        sessionStorage.removeItem("authToken");
        delete apiClient.defaults.headers.common["Authorization"];
    },

    // Update base URL
    updateBaseURL: (newBaseURL: string): void => {
        apiClient.defaults.baseURL = newBaseURL;
    },
};

// Export default instance
export default apiClient;

// Export types for use in components
export type { AxiosResponse, AxiosRequestConfig };
