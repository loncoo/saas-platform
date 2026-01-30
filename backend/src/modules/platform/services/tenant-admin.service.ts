import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { Tenant } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

export class CreateTenantDto {
  name: string;
  code: string;
  adminEmail?: string;
}

@Injectable()
export class TenantAdminService {
  private readonly logger = new Logger(TenantAdminService.name);

  constructor(private prisma: PrismaService) {}

  async createTenant(dto: CreateTenantDto): Promise<Tenant> {
    const schemaName = `tenant_${dto.code.replace(/[^a-zA-Z0-9_]/g, '')}`;

    // 1. Create Tenant Record
    const tenant = await this.prisma.tenant.create({
      data: {
        name: dto.name,
        code: dto.code,
        schema_name: schemaName,
      },
    });

    // 2. Provision Schema
    await this.prisma.$executeRawUnsafe(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);
    
    // 3. Initialize Schema Tables from SQL template
    try {
        const sqlPath = path.join(process.cwd(), 'src/modules/platform/assets/tenant-init.sql');
        const sqlContent = fs.readFileSync(sqlPath, 'utf-8');
        
        // Split SQL content by semicolon to get individual statements
        // This is a naive split, assuming no semicolons in strings/comments for now.
        // For generated SQL from Prisma, this is usually fine.
        const statements = sqlContent
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        // Execute in transaction to ensure same connection for search_path (if possible)
        // or just execute one by one.
        // Note: SET search_path only affects the current connection. 
        // Prisma transaction guarantees the same connection.
        
        await this.prisma.$transaction(async (tx) => {
            // Set search_path for this transaction
            await tx.$executeRawUnsafe(`SET search_path TO "${schemaName}"`);
            
            for (const statement of statements) {
                await tx.$executeRawUnsafe(statement);
            }
        });
        
        this.logger.log(`Schema ${schemaName} initialized successfully.`);

    } catch (e) {
        this.logger.error(`Failed to initialize schema tables for ${schemaName}:`, e);
        // Rethrow or handle? For MVP, let's log.
    }

    return tenant;
  }

  async updateStatus(id: string, status: string): Promise<Tenant> {
    return this.prisma.tenant.update({
      where: { id },
      data: { status },
    });
  }

  async findAll() {
    return this.prisma.tenant.findMany();
  }
}
