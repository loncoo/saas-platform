import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateQualityInspectionDto {
    code: string;
    workOrderId: string;
    type: string;
    inspectorId?: string;
    result?: string;
    status?: string;
}
export declare class UpdateQualityInspectionDto {
    status?: string;
    result?: string;
}
export declare class QualityInspectionService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateQualityInspectionDto): Promise<any>;
    findAll(workOrderId?: string): Promise<any>;
    update(id: string, data: UpdateQualityInspectionDto): Promise<any>;
}
