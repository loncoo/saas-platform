import { PrismaService } from '../../../prisma/prisma.service';
export declare class AnalyticsService {
    private prisma;
    constructor(prisma: PrismaService);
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
