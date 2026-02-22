export interface PredictRequest {
    temperature: number;
    humidity: number;
    wind_speed: number;
    general_diffuse_flows: number;
    diffuse_flows: number;
    datetime: string;
}

export interface PredictResponse {
    prediction: number;
    unit: string;
    datetime_used: string;
}
