export declare class TenantContext {
    private static storage;
    static run(callback: () => void): void;
    static setTenantId(tenantId: string): void;
    static getTenantId(): string | undefined;
    static setSchemaName(schemaName: string): void;
    static getSchemaName(): string | undefined;
}
