// Common types for the SaaS platform

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface TenantContext {
  tenantId: string;
  tenantName: string;
  schemaName: string;
}

export interface UserContext {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  roleId: string;
  tenantId: string;
}

export interface JwtPayload {
  userId: string;
  email: string;
  tenantId: string;
  roleId: string;
  iat: number;
  exp: number;
}