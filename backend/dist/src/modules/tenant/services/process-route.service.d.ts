import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateProcessRouteNodeDto {
    sequence: number;
    name: string;
    workstationId?: string;
    workstationType?: string;
    standardTime: number;
    description?: string;
}
export declare class CreateProcessRouteDto {
    productId: string;
    code: string;
    name: string;
    version?: string;
    nodes: CreateProcessRouteNodeDto[];
}
export declare class UpdateProcessRouteDto {
    name?: string;
    version?: string;
    status?: string;
    isDefault?: boolean;
}
export declare class ProcessRouteService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateProcessRouteDto): Promise<any>;
    findAll(productId?: string): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, data: UpdateProcessRouteDto): Promise<any>;
    remove(id: string): Promise<any>;
}
