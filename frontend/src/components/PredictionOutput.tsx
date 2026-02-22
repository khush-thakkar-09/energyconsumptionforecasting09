import React from 'react';
import type { PredictResponse } from '../types/prediction';
import { formatWatts, formatKilowatts, formatDatetime } from '../utils/formatters';
import LoadingSpinner from './LoadingSpinner';

interface PredictionOutputProps {
    result: PredictResponse | null;
    loading: boolean;
    error: string | null;
}

const PredictionOutput: React.FC<PredictionOutputProps> = ({ result, loading, error }) => {
    // Loading state
    if (loading) {
        return (
            <div className="flex items-center justify-center h-full min-h-[300px]">
                <LoadingSpinner />
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="flex items-center justify-center h-full min-h-[300px]">
                <div className="text-center px-6">
                    <div className="text-4xl mb-4">⚠️</div>
                    <p className="text-red-400 text-base leading-relaxed">{error}</p>
                </div>
            </div>
        );
    }

    // Success state
    if (result) {
        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[300px] fade-in-up">
                <p className="text-gray-400 text-sm uppercase tracking-widest mb-2">Predicted Consumption</p>
                <p className="text-5xl font-bold text-white mb-2">
                    {formatWatts(result.prediction)} <span className="text-2xl text-violet-400 font-normal">W</span>
                </p>
                <p className="text-xl text-gray-300 mb-6">
                    {formatKilowatts(result.prediction)} kW
                </p>
                <div className="w-16 h-px bg-gradient-to-r from-transparent via-violet-500 to-transparent mb-6" />
                <p className="text-gray-500 text-sm">
                    {formatDatetime(result.datetime_used)}
                </p>
            </div>
        );
    }

    // Empty / placeholder state
    return (
        <div className="flex items-center justify-center h-full min-h-[300px]">
            <div className="text-center px-6">
                <div className="text-5xl mb-4 opacity-30">⚡</div>
                <p className="text-gray-500 text-base">
                    Enter weather conditions and click<br />
                    <span className="font-semibold text-gray-400">Make Prediction</span>
                </p>
            </div>
        </div>
    );
};

export default PredictionOutput;
