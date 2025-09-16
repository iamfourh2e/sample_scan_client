import { ref, computed, readonly } from "vue";
import type { Ref } from "vue";
import { CustomApiError } from "../utils/axios_instance";

interface UseApiState<T> {
    data: Ref<T | null>;
    loading: Ref<boolean>;
    error: Ref<CustomApiError | Error | null>;
}

interface UseApiOptions {
    immediate?: boolean;
    onSuccess?: (data: any) => void;
    onError?: (error: CustomApiError | Error) => void;
    resetOnCall?: boolean;
}

export function useApi<T = any>(
    apiFunction: (...args: any[]) => Promise<T>,
    options: UseApiOptions = {},
): UseApiState<T> & {
    execute: (...args: any[]) => Promise<T | null>;
    reset: () => void;
} {
    const data = ref<T | null>(null);
    const loading = ref(false);
    const error = ref<CustomApiError | Error | null>(null);

    const {
        immediate = false,
        onSuccess,
        onError,
        resetOnCall = true,
    } = options;

    const execute = async (...args: any[]): Promise<T | null> => {
        try {
            if (resetOnCall) {
                reset();
            }

            loading.value = true;
            error.value = null;

            const result = await apiFunction(...args);
            data.value = result;

            if (onSuccess) {
                onSuccess(result);
            }

            return result;
        } catch (err: unknown) {
            const apiError =
                err instanceof CustomApiError ? err : new Error(String(err));
            error.value = apiError;

            if (onError) {
                onError(apiError);
            } else {
                console.error("API call failed:", apiError);
            }

            return null;
        } finally {
            loading.value = false;
        }
    };

    const reset = () => {
        data.value = null;
        error.value = null;
        loading.value = false;
    };

    // Execute immediately if requested
    if (immediate) {
        execute();
    }

    return {
        data: data as Ref<T | null>,
        loading,
        error,
        execute,
        reset,
    };
}

// Specialized composable for paginated API calls
export function usePaginatedApi<T = any>(
    apiFunction: (
        page: number,
        limit: number,
        ...args: any[]
    ) => Promise<{
        data: T[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>,
    initialLimit: number = 20,
    options: UseApiOptions = {},
) {
    const items = ref<T[]>([]);
    const pagination = ref({
        page: 1,
        limit: initialLimit,
        total: 0,
        totalPages: 0,
    });
    const loading = ref(false);
    const error = ref<CustomApiError | Error | null>(null);
    const hasMore = computed(
        () => pagination.value.page < pagination.value.totalPages,
    );

    const { onSuccess, onError } = options;

    const load = async (
        page: number = 1,
        append: boolean = false,
        ...args: any[]
    ) => {
        try {
            loading.value = true;
            error.value = null;

            const result = await apiFunction(
                page,
                pagination.value.limit,
                ...args,
            );

            if (append && page > 1) {
                items.value = [...items.value, ...result.data] as T[];
            } else {
                items.value = result.data as T[];
            }

            pagination.value = result.pagination;

            if (onSuccess) {
                onSuccess(result);
            }

            return result;
        } catch (err: unknown) {
            const apiError =
                err instanceof CustomApiError ? err : new Error(String(err));
            error.value = apiError;

            if (onError) {
                onError(apiError);
            } else {
                console.error("Paginated API call failed:", apiError);
            }

            return null;
        } finally {
            loading.value = false;
        }
    };

    const loadMore = async (...args: any[]) => {
        if (hasMore.value && !loading.value) {
            await load(pagination.value.page + 1, true, ...args);
        }
    };

    const refresh = async (...args: any[]) => {
        await load(1, false, ...args);
    };

    const reset = () => {
        items.value = [];
        pagination.value = {
            page: 1,
            limit: initialLimit,
            total: 0,
            totalPages: 0,
        };
        error.value = null;
        loading.value = false;
    };

    return {
        items,
        pagination: readonly(pagination),
        loading: readonly(loading),
        error: readonly(error),
        hasMore,
        load,
        loadMore,
        refresh,
        reset,
    };
}

// Composable for handling file uploads
export function useFileUpload(
    uploadFunction: (
        file: File,
        onProgress?: (progress: number) => void,
    ) => Promise<any>,
    options: UseApiOptions = {},
) {
    const uploading = ref(false);
    const progress = ref(0);
    const error = ref<CustomApiError | Error | null>(null);
    const result = ref<any>(null);

    const { onSuccess, onError } = options;

    const upload = async (file: File) => {
        try {
            uploading.value = true;
            progress.value = 0;
            error.value = null;
            result.value = null;

            const uploadResult = await uploadFunction(file, (progressValue) => {
                progress.value = progressValue;
            });

            result.value = uploadResult;

            if (onSuccess) {
                onSuccess(uploadResult);
            }

            return uploadResult;
        } catch (err: unknown) {
            const apiError =
                err instanceof CustomApiError ? err : new Error(String(err));
            error.value = apiError;

            if (onError) {
                onError(apiError);
            } else {
                console.error("File upload failed:", apiError);
            }

            return null;
        } finally {
            uploading.value = false;
        }
    };

    const reset = () => {
        progress.value = 0;
        error.value = null;
        result.value = null;
        uploading.value = false;
    };

    return {
        uploading: readonly(uploading),
        progress: readonly(progress),
        error: readonly(error),
        result: readonly(result),
        upload,
        reset,
    };
}

// Export commonly used computed helpers
export const useApiHelpers = () => {
    const isError = (error: unknown): error is CustomApiError => {
        return error instanceof CustomApiError;
    };

    const getErrorMessage = (error: unknown): string => {
        if (isError(error)) {
            return error.message;
        }
        if (error instanceof Error) {
            return error.message;
        }
        return "An unknown error occurred";
    };

    const getErrorDetails = (error: unknown): any => {
        if (isError(error)) {
            return error.details;
        }
        return null;
    };

    const isNetworkError = (error: unknown): boolean => {
        return (
            isError(error) &&
            (error.code === "NETWORK_ERROR" || error.status === 0)
        );
    };

    const isServerError = (error: unknown): boolean => {
        return isError(error) && error.status >= 500;
    };

    const isClientError = (error: unknown): boolean => {
        return isError(error) && error.status >= 400 && error.status < 500;
    };

    return {
        isError,
        getErrorMessage,
        getErrorDetails,
        isNetworkError,
        isServerError,
        isClientError,
    };
};
