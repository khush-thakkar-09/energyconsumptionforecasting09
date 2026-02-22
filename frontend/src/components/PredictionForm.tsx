import React, { useState, useEffect } from 'react';
import type { PredictRequest } from '../types/prediction';

interface PredictionFormProps {
    onSubmit: (data: PredictRequest) => void;
    loading: boolean;
}

interface FormErrors {
    humidity?: string;
    wind_speed?: string;
}

const PredictionForm: React.FC<PredictionFormProps> = ({ onSubmit, loading }) => {
    const [temperature, setTemperature] = useState('');
    const [humidity, setHumidity] = useState('');
    const [windSpeed, setWindSpeed] = useState('');
    const [generalDiffuseFlows, setGeneralDiffuseFlows] = useState('');
    const [diffuseFlows, setDiffuseFlows] = useState('');
    const [datetime, setDatetime] = useState('');
    const [errors, setErrors] = useState<FormErrors>({});

    // Auto-fill datetime to current on mount
    useEffect(() => {
        const now = new Date();
        const iso = now.toISOString().slice(0, 16);
        setDatetime(iso);
    }, []);

    const allFieldsFilled =
        temperature !== '' &&
        humidity !== '' &&
        windSpeed !== '' &&
        generalDiffuseFlows !== '' &&
        diffuseFlows !== '' &&
        datetime !== '';

    const validate = (): boolean => {
        const newErrors: FormErrors = {};

        const h = parseFloat(humidity);
        if (h < 0 || h > 100) {
            newErrors.humidity = 'Humidity must be between 0 and 100';
        }

        const w = parseFloat(windSpeed);
        if (w < 0) {
            newErrors.wind_speed = 'Wind speed cannot be negative';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        onSubmit({
            temperature: parseFloat(temperature),
            humidity: parseFloat(humidity),
            wind_speed: parseFloat(windSpeed),
            general_diffuse_flows: parseFloat(generalDiffuseFlows),
            diffuse_flows: parseFloat(diffuseFlows),
            datetime,
        });
    };

    const inputGroup = (
        label: string,
        value: string,
        setter: (v: string) => void,
        id: string,
        opts?: { step?: string; error?: string; placeholder?: string }
    ) => (
        <div className="mb-5">
            <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-2">
                {label}
            </label>
            <input
                id={id}
                type="number"
                step={opts?.step || 'any'}
                value={value}
                onChange={(e) => setter(e.target.value)}
                placeholder={opts?.placeholder || ''}
                className="input-field"
                required
            />
            {opts?.error && <p className="error-text">{opts.error}</p>}
        </div>
    );

    return (
        <form onSubmit={handleSubmit}>
            {inputGroup('Temperature (°C)', temperature, setTemperature, 'temperature', {
                placeholder: 'e.g. 18.5',
            })}
            {inputGroup('Humidity (%)', humidity, setHumidity, 'humidity', {
                placeholder: '0 – 100',
                error: errors.humidity,
            })}
            {inputGroup('Wind Speed (m/s)', windSpeed, setWindSpeed, 'wind_speed', {
                placeholder: 'e.g. 1.2',
                error: errors.wind_speed,
            })}
            {inputGroup('General Diffuse Flows', generalDiffuseFlows, setGeneralDiffuseFlows, 'general_diffuse_flows', {
                placeholder: 'e.g. 0.45',
            })}
            {inputGroup('Diffuse Flows', diffuseFlows, setDiffuseFlows, 'diffuse_flows', {
                placeholder: 'e.g. 0.23',
            })}

            <div className="mb-6">
                <label htmlFor="datetime" className="block text-sm font-medium text-gray-300 mb-2">
                    Date & Time
                </label>
                <input
                    id="datetime"
                    type="datetime-local"
                    value={datetime}
                    onChange={(e) => setDatetime(e.target.value)}
                    className="input-field"
                    required
                />
            </div>

            <button
                type="submit"
                disabled={!allFieldsFilled || loading}
                className="btn-primary w-full flex items-center justify-center gap-2"
            >
                {loading ? (
                    <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Predicting...
                    </>
                ) : (
                    'Make Prediction'
                )}
            </button>
        </form>
    );
};

export default PredictionForm;
