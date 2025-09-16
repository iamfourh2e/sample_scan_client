import { apiUtils, CustomApiError } from "../utils/axios_instance";
import type { AxiosRequestConfig } from "axios";

// Type definitions for API responses
export interface HealthCheckResponse {
    status: string;
    timestamp?: string;
    version?: string;
    uptime?: number;
}

export interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    createdAt: string;
    updatedAt: string;
}
export interface ConfirmTokenRequest {
    ticketId: string;
    ticketHash: string;
}
export interface ConfirmTokenResponse {
    success: boolean;
}
export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    user: User;
    token: string;
    refreshToken?: string;
    expiresIn: number;
}

export interface RegisterRequest {
    email: string;
    password: string;
    name: string;
}

export interface QRCodeData {
    id: string;
    data: string;
    type: "url" | "text" | "wifi" | "contact";
    createdAt: string;
    scannedCount: number;
}

export interface ScanRequest {
    qrData: string;
    location?: {
        latitude: number;
        longitude: number;
    };
    deviceInfo?: string;
}

export interface ApiResponse<T> {
    data: T;
    message?: string;
    success: boolean;
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

// API Service class
export class ApiService {
    // Health Check
    static async healthCheck(): Promise<HealthCheckResponse> {
        try {
            return await apiUtils.healthCheck();
        } catch (error) {
            throw error;
        }
    }

    // Authentication methods
    static async login(credentials: LoginRequest): Promise<LoginResponse> {
        try {
            const response = await apiUtils.post<ApiResponse<LoginResponse>>(
                "/v1/auth/login",
                credentials,
            );

            // Store auth token
            if (response.data.token) {
                apiUtils.setAuthToken(response.data.token);
            }

            return response.data;
        } catch (error) {
            console.error("Login failed:", error);
            throw error;
        }
    }
    static async confirmToken(
        credentials: ConfirmTokenRequest,
    ): Promise<ConfirmTokenResponse> {
        try {
            const response = await apiUtils.get<
                ApiResponse<ConfirmTokenResponse>
            >(
                "/v1/qrscans/confirm-token" +
                    `?ticket_id=${credentials.ticketId}` +
                    `&token_confirmation=${credentials.ticketHash}`,
            );

            return response;
        } catch (error) {
            throw error;
        }
    }

    static async register(userData: RegisterRequest): Promise<LoginResponse> {
        try {
            const response = await apiUtils.post<ApiResponse<LoginResponse>>(
                "/v1/auth/register",
                userData,
            );

            // Store auth token
            if (response.data.token) {
                apiUtils.setAuthToken(response.data.token);
            }

            return response.data;
        } catch (error) {
            console.error("Registration failed:", error);
            throw error;
        }
    }

    static async logout(): Promise<void> {
        try {
            await apiUtils.get("/v1/qrscans/clear-cookie");
        } catch (error) {
            console.error("Logout API call failed:", error);
        } finally {
            // Always clear local token regardless of API response
            apiUtils.clearAuthToken();
        }
    }

    static async refreshToken(): Promise<{ token: string }> {
        try {
            const response =
                await apiUtils.post<ApiResponse<{ token: string }>>(
                    "/v1/auth/refresh",
                );

            // Update stored token
            if (response.data.token) {
                apiUtils.setAuthToken(response.data.token);
            }

            return response.data;
        } catch (error) {
            console.error("Token refresh failed:", error);
            apiUtils.clearAuthToken();
            throw error;
        }
    }

    // User methods
    static async getCurrentUser(): Promise<User> {
        try {
            const response =
                await apiUtils.get<ApiResponse<User>>("/v1/user/me");
            return response.data;
        } catch (error) {
            console.error("Failed to get current user:", error);
            throw error;
        }
    }

    static async updateProfile(userData: Partial<User>): Promise<User> {
        try {
            const response = await apiUtils.put<ApiResponse<User>>(
                "/v1/user/profile",
                userData,
            );
            return response.data;
        } catch (error) {
            console.error("Failed to update profile:", error);
            throw error;
        }
    }

    // QR Code methods
    static async scanQRCode(scanData: ScanRequest): Promise<QRCodeData> {
        try {
            const response = await apiUtils.post<ApiResponse<QRCodeData>>(
                "/v1/qr/scan",
                scanData,
            );
            return response.data;
        } catch (error) {
            console.error("QR scan failed:", error);
            throw error;
        }
    }

    static async getQRHistory(
        page: number = 1,
        limit: number = 20,
    ): Promise<PaginatedResponse<QRCodeData>> {
        try {
            const response = await apiUtils.get<
                ApiResponse<PaginatedResponse<QRCodeData>>
            >("/v1/qr/history", {
                params: { page, limit },
            });
            return response.data;
        } catch (error) {
            console.error("Failed to get QR history:", error);
            throw error;
        }
    }

    static async getQRCodeById(id: string): Promise<QRCodeData> {
        try {
            const response = await apiUtils.get<ApiResponse<QRCodeData>>(
                `/v1/qr/${id}`,
            );
            return response.data;
        } catch (error) {
            console.error(`Failed to get QR code ${id}:`, error);
            throw error;
        }
    }

    static async deleteQRCode(id: string): Promise<void> {
        try {
            await apiUtils.delete(`/v1/qr/${id}`);
        } catch (error) {
            console.error(`Failed to delete QR code ${id}:`, error);
            throw error;
        }
    }

    // File upload methods
    static async uploadImage(
        file: File,
        onProgress?: (progress: number) => void,
    ): Promise<{ url: string; id: string }> {
        try {
            const response = await apiUtils.uploadFile(
                "/v1/upload/image",
                file,
                onProgress,
            );
            return response.data;
        } catch (error) {
            console.error("Image upload failed:", error);
            throw error;
        }
    }

    // Generic methods for custom endpoints
    static async customGet<T>(
        endpoint: string,
        config?: AxiosRequestConfig,
    ): Promise<T> {
        try {
            return await apiUtils.get<T>(endpoint, config);
        } catch (error) {
            console.error(`Custom GET request to ${endpoint} failed:`, error);
            throw error;
        }
    }

    static async customPost<T, D = any>(
        endpoint: string,
        data?: D,
        config?: AxiosRequestConfig,
    ): Promise<T> {
        try {
            return await apiUtils.post<T, D>(endpoint, data, config);
        } catch (error) {
            console.error(`Custom POST request to ${endpoint} failed:`, error);
            throw error;
        }
    }

    // Utility method to check if error is API error
    static isApiError(error: unknown): error is CustomApiError {
        return error instanceof CustomApiError;
    }

    // Method to handle common error scenarios
    static handleError(error: unknown): string {
        if (this.isApiError(error)) {
            switch (error.status) {
                case 401:
                    // Handle unauthorized - maybe redirect to login
                    return "Unauthorized access - redirecting to login";
                case 403:
                    // Handle forbidden
                    return "Access forbidden";
                case 404:
                    // Handle not found
                    return "Resource not found";
                case 422:
                    return "Validation error:" + error.details;
                case 429:
                    return "Too many requests - please try again later";
                case 500:
                    return "Server error - please try again later";
                    break;
                default:
                    return "API Error:" + error.message;
            }
        } else {
            return "Unexpected error:" + error;
        }
    }
}

// Export default instance
export default ApiService;
