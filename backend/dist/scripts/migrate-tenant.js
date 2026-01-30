"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const child_process_1 = require("child_process");
const util_1 = require("util");
const dotenv_1 = require("dotenv");
dotenv_1.default.config();
const execAsync = util_1.default.promisify(child_process_1.exec);
const prisma = new client_1.PrismaClient();
async function migrateTenant(tenantId, schemaName) {
    console.log(`Starting migration for tenant ${tenantId} (Schema: ${schemaName})...`);
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
        throw new Error('DATABASE_URL is not defined');
    }
    const tenantDbUrl = dbUrl.includes('?')
        ? `${dbUrl}&schema=${schemaName}`
        : `${dbUrl}?schema=${schemaName}`;
    try {
        console.log(`Running prisma migrate deploy for schema: ${schemaName}`);
        const { stdout, stderr } = await execAsync(`DATABASE_URL="${tenantDbUrl}" npx prisma migrate deploy`);
        if (stdout)
            console.log(stdout);
        if (stderr)
            console.error(stderr);
        console.log(`Successfully migrated schema: ${schemaName}`);
    }
    catch (error) {
        console.error(`Failed to migrate schema ${schemaName}:`, error);
        throw error;
    }
}
async function main() {
    try {
        const args = process.argv.slice(2);
        const targetTenantId = args[0];
        if (targetTenantId) {
            const tenant = await prisma.tenant.findUnique({ where: { id: targetTenantId } });
            if (!tenant)
                throw new Error(`Tenant ${targetTenantId} not found`);
            if (!tenant.schemaName)
                throw new Error(`Tenant ${targetTenantId} has no schema name`);
            await migrateTenant(tenant.id, tenant.schemaName);
        }
        else {
            console.log('Migrating ALL active tenants...');
            const tenants = await prisma.tenant.findMany({ where: { isActive: true } });
            for (const tenant of tenants) {
                if (tenant.schemaName) {
                    await migrateTenant(tenant.id, tenant.schemaName);
                }
            }
        }
    }
    catch (error) {
        console.error('Migration script failed:', error);
        process.exit(1);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
//# sourceMappingURL=migrate-tenant.js.map