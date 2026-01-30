export declare class TenantContext {
    private static storage;
    static run<R>(callback: () => R): R;
    static setTenantId(tenantId: string): void;
    static getTenantId(): string | undefined;
    static setSchemaName(schemaName: string): void;
    static getSchemaName(): string | undefined;
}
