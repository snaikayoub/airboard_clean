export type Scenario = "S1" | "S2" | "S3";

export interface DataPoint {
    time: string;
    date?: string;
    wind_speed: number;
    wind_dir: number;
    temperature: number;
    humidity: number;
    scenario?: Scenario;
}