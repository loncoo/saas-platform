import { Cache } from 'cache-manager';
import { PrismaService } from '../../../prisma/prisma.service';
export declare class AnalyticsService {
    private prisma;
    private cacheManager;
    constructor(prisma: PrismaService, cacheManager: Cache);
    getDashboardStats(): Promise<unknown>;
    getProductionTrend(): Promise<any>;
    getFinancialTrend(): Promise<unknown>;
}
