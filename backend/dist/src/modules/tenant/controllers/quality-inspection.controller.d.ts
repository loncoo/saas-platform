import { QualityInspectionService, CreateQualityInspectionDto, UpdateQualityInspectionDto } from '../services/quality-inspection.service';
export declare class QualityInspectionController {
    private readonly inspectionService;
    constructor(inspectionService: QualityInspectionService);
    create(createDto: CreateQualityInspectionDto): Promise<any>;
    findAll(workOrderId?: string): Promise<any>;
    update(id: string, updateDto: UpdateQualityInspectionDto): Promise<any>;
}
