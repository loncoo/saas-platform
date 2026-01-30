import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateBomItemDto {
    itemId: string;
    quantity: number;
    unit?: string;
}
export declare class CreateBomDto {
    productId: string;
    version?: string;
    items: CreateBomItemDto[];
}
export declare class UpdateBomDto {
    version?: string;
    status?: string;
    isDefault?: boolean;
}
export declare class BomService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateBomDto): Promise<any>;
    findAll(productId?: string): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, data: UpdateBomDto): Promise<any>;
    remove(id: string): Promise<any>;
    addItem(bomId: string, item: CreateBomItemDto): Promise<any>;
    removeItem(itemId: string): Promise<any>;
}
