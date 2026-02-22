import React from 'react';
import { useNavigate } from 'react-router-dom';
import ShaderBackground from '../components/ui/shader-background';

const Landing: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="relative w-full h-full overflow-hidden">
            <ShaderBackground />

            {/* Content overlay */}
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center">
                {/* Top-right button with evident space from edges */}
                <div className="absolute top-10 right-12 lg:top-14 lg:right-16">
                    <button
                        onClick={() => navigate('/predict')}
                        className="btn-primary text-sm px-7 py-3 shadow-lg"
                    >
                        Make a Prediction →
                    </button>
                </div>

                {/* Centered title + tagline */}
                <div className="text-center fade-in-up">
                    <h1 className="text-[7rem] md:text-[9rem] font-extrabold text-white tracking-tighter mb-4">
                        Grid<span className="text-violet-400">Sense</span>
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-300 leading-relaxed font-light">
                        10-minute power consumption forecasting<br />
                        for smart grid operators
                    </p>
                </div>

                {/* Footer */}
                <div className="absolute bottom-10 w-full text-center">
                    <p className="text-xs text-gray-500 tracking-wide">
                        Powered by XGBoost &nbsp;|&nbsp; Tétouan City Grid Data, Morocco
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Landing;
