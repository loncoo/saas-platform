import { PrismaClient } from '@prisma/client';
import { exec } from 'child_process';
import util from 'util';
import dotenv from 'dotenv';

dotenv.config();

const execAsync = util.promisify(exec);
const prisma = new PrismaClient();

async function migrateTenant(tenantId: string, schemaName: string) {
  console.log(`Starting migration for tenant ${tenantId} (Schema: ${schemaName})...`);
  
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    throw new Error('DATABASE_URL is not defined');
  }

  // Append schema parameter to connection string
  // Note: If using PgBouncer, ensure it supports the schema parameter or use direct connection
  const tenantDbUrl = dbUrl.includes('?') 
    ? `${dbUrl}&schema=${schemaName}` 
    : `${dbUrl}?schema=${schemaName}`;

  try {
    // Run prisma migrate deploy
    // We use 'deploy' for production/staging migrations
    console.log(`Running prisma migrate deploy for schema: ${schemaName}`);
    
    const { stdout, stderr } = await execAsync(`DATABASE_URL="${tenantDbUrl}" npx prisma migrate deploy`);
    
    if (stdout) console.log(stdout);
    if (stderr) console.error(stderr);
    
    console.log(`Successfully migrated schema: ${schemaName}`);
  } catch (error) {
    console.error(`Failed to migrate schema ${schemaName}:`, error);
    throw error;
  }
}

async function main() {
  try {
    const args = process.argv.slice(2);
    const targetTenantId = args[0];

    if (targetTenantId) {
      // Migrate single tenant
      const tenant = await prisma.tenant.findUnique({ where: { id: targetTenantId } });
      if (!tenant) throw new Error(`Tenant ${targetTenantId} not found`);
      if (!tenant.schemaName) throw new Error(`Tenant ${targetTenantId} has no schema name`);
      
      await migrateTenant(tenant.id, tenant.schemaName);
    } else {
      // Migrate all active tenants
      console.log('Migrating ALL active tenants...');
      const tenants = await prisma.tenant.findMany({ where: { isActive: true } });
      
      for (const tenant of tenants) {
        if (tenant.schemaName) {
          await migrateTenant(tenant.id, tenant.schemaName);
        }
      }
    }
  } catch (error) {
    console.error('Migration script failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
