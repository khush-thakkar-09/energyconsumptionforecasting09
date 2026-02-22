import type { PredictRequest, PredictResponse } from '../types/prediction';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export async function postPredict(data: PredictRequest): Promise<PredictResponse> {
    console.log('[GridSense] Predict clicked —', data);
    console.log(`[GridSense] Sending POST to ${API_BASE}/predict`);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
        const response = await fetch(`${API_BASE}/predict`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            if (response.status === 500) {
                throw new Error('Prediction failed. Check the terminal for details.');
            }
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || `Server error: ${response.status}`);
        }

        const result: PredictResponse = await response.json();
        console.log('[GridSense] Response received —', result);
        return result;
    } catch (error: unknown) {
        clearTimeout(timeoutId);

        if (error instanceof DOMException && error.name === 'AbortError') {
            const msg = 'Request timed out. Please try again.';
            console.error(`[GridSense] ERROR — ${msg}`);
            throw new Error(msg);
        }

        if (error instanceof TypeError && error.message.includes('fetch')) {
            const msg = 'Could not reach the prediction server. Make sure the backend is running on port 8000.';
            console.error(`[GridSense] ERROR — ${msg}. Is the backend running on port 8000?`);
            throw new Error(msg);
        }

        const msg = error instanceof Error ? error.message : 'Unknown error';
        console.error(`[GridSense] ERROR — ${msg}. Is the backend running on port 8000?`);
        throw error;
    }
}
