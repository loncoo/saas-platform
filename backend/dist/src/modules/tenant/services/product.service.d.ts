import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateProductDto {
    code: string;
    name: string;
    description?: string;
}
export declare class UpdateProductDto {
    name?: string;
    description?: string;
}
export declare class ProductService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateProductDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, data: UpdateProductDto): Promise<any>;
    remove(id: string): Promise<any>;
}
