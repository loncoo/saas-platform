import { AnalyticsService } from '../services/analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getDashboardStats(): Promise<unknown>;
    getProductionTrend(): Promise<any>;
    getFinancialTrend(): Promise<unknown>;
}
