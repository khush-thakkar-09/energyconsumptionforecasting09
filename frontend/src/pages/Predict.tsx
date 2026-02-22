import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PredictionForm from '../components/PredictionForm';
import PredictionOutput from '../components/PredictionOutput';
import { postPredict } from '../api/predict';
import type { PredictRequest, PredictResponse } from '../types/prediction';
import ShaderBackground from '../components/ui/shader-background';

const Predict: React.FC = () => {
    const navigate = useNavigate();
    const [result, setResult] = useState<PredictResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (data: PredictRequest) => {
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await postPredict(data);
            setResult(response);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'An unknown error occurred';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen w-full overflow-hidden">
            {/* Shader background behind everything */}
            <ShaderBackground />

            {/* Content layer */}
            <div className="relative z-10 min-h-screen flex flex-col">
                {/* Header */}
                <header className="flex items-center justify-between px-8 py-6 border-b border-white/10 backdrop-blur-sm bg-black/20">
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-3 group cursor-pointer"
                    >
                        <span className="text-4xl font-extrabold text-white tracking-tight">
                            Grid<span className="text-violet-400">Sense</span>
                        </span>
                    </button>
                    <span className="text-xs text-gray-400 tracking-wider uppercase font-semibold">
                        Power Forecasting
                    </span>
                </header>

                {/* Main content — perfectly centered panels */}
                <main className="flex-1 flex items-center justify-center p-8 w-full">
                    <div className="flex flex-col lg:flex-row gap-10 w-full max-w-6xl items-stretch justify-center">
                        {/* Left panel — Input form */}
                        <div className="w-full lg:w-[500px] flex-shrink-0 flex items-stretch">
                            <div className="glass-card p-10 flex flex-col w-full min-h-[500px] shadow-2xl bg-black/10">
                                <h2 className="text-2xl font-bold text-white mb-2">Input Parameters</h2>
                                <p className="text-sm text-gray-400 mb-8 pb-4 border-b border-white/10">
                                    Enter current weather conditions and datetime
                                </p>
                                <div className="flex-1">
                                    <PredictionForm onSubmit={handleSubmit} loading={loading} />
                                </div>
                            </div>
                        </div>

                        {/* Right panel — Output */}
                        <div className="w-full lg:w-[500px] flex-shrink-0 flex items-stretch">
                            <div className="glass-card p-10 flex flex-col w-full min-h-[500px] shadow-2xl bg-black/10">
                                <h2 className="text-2xl font-bold text-white mb-2">Prediction Result</h2>
                                <p className="text-sm text-gray-400 mb-8 pb-4 border-b border-white/10">
                                    Zone 1 power consumption — 10 min ahead
                                </p>
                                <div className="flex-1 flex flex-col justify-center relative">
                                    <PredictionOutput result={result} loading={loading} error={error} />
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Predict;
