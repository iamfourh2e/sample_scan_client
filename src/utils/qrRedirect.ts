import { apiClient } from './axios_instance';

export interface QRResponse {
    qr: {
        id: string;
        data?: string;
        url?: string;
    };
}

export interface QRRedirectOptions {
    baseUrl?: string;
    target?: '_blank' | '_self' | '_parent' | '_top';
    features?: string;
    fallbackToSameWindow?: boolean;
}

const DEFAULT_OPTIONS: Required<QRRedirectOptions> = {
    baseUrl: 'http://localhost:5173',
    target: '_blank',
    features: 'width=800,height=600,scrollbars=yes,resizable=yes',
    fallbackToSameWindow: true
};

/**
 * QR Redirect Utility Class
 * Handles QR code generation and reliable redirection
 */
export class QRRedirectUtil {
    private static options: Required<QRRedirectOptions> = DEFAULT_OPTIONS;

    /**
     * Configure default options for QR redirects
     */
    static configure(options: Partial<QRRedirectOptions>): void {
        this.options = { ...this.options, ...options };
    }

    /**
     * Generate QR code and redirect immediately
     * This must be called directly from a user interaction event
     */
    static async generateAndRedirect(
        options?: Partial<QRRedirectOptions>
    ): Promise<{ success: boolean; qrId?: string; error?: string }> {
        const config = { ...this.options, ...options };

        try {
            // Pre-open the window immediately (while in user interaction context)
            let newWindow: Window | null = null;

            if (config.target === '_blank') {
                newWindow = window.open('
