import { AnalyticsService } from '../services/analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getDashboardStats(): Promise<{
        workOrders: {
            total: number;
            inProgress: number;
            completed: number;
            draft: number;
            breakdown: any;
        };
        financials: {
            sales: number;
            purchase: number;
        };
        inventory: {
            totalItems: any;
            lowStock: any;
        };
        recentActivities: {
            workOrders: any;
            sales: any;
        };
    }>;
    getProductionTrend(): Promise<any>;
}
