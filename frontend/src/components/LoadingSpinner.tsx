import React from 'react';

const LoadingSpinner: React.FC<{ text?: string }> = ({ text = 'Predicting...' }) => {
    return (
        <div className="flex flex-col items-center justify-center gap-4">
            <div className="spinner" />
            <p className="text-gray-400 text-sm font-medium">{text}</p>
        </div>
    );
};

export default LoadingSpinner;
