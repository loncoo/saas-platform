import { BomService, CreateBomDto, UpdateBomDto, CreateBomItemDto } from '../services/bom.service';
export declare class BomController {
    private readonly bomService;
    constructor(bomService: BomService);
    create(createBomDto: CreateBomDto): Promise<any>;
    findAll(productId?: string): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, updateBomDto: UpdateBomDto): Promise<any>;
    remove(id: string): Promise<any>;
    addItem(id: string, item: CreateBomItemDto): Promise<any>;
    removeItem(itemId: string): Promise<any>;
}
