import { PrismaClient } from '@prisma/client';

export interface LeadRecord {
  id: string;
  createdAt: Date;
  type: string;
  country: string | null;
  city: string | null;
  name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  page: string | null;
  details: string | null;
  score: string | null;
  status: string;
}

export interface EventRecord {
  id: string;
  createdAt: Date;
  type: string;
  page: string | null;
  ref: string | null;
  ua: string | null;
  session: string | null;
  ip: string | null;
  country: string | null;
  device: string | null;
  browser: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  action: string | null;
  phone: string | null;
}

interface LeadDelegate {
  create(args: { data: Partial<Omit<LeadRecord, 'createdAt'>> }): Promise<LeadRecord>;
  findMany(args?: { where?: Record<string, unknown>; orderBy?: { createdAt: 'desc' | 'asc' }; take?: number }): Promise<LeadRecord[]>;
  update(args: { where: { id: string }; data: { status: string } }): Promise<LeadRecord>;
  count(args?: { where?: Record<string, unknown> }): Promise<number>;
}

interface EventDelegate {
  create(args: { data: Partial<Omit<EventRecord, 'createdAt'>> & { id: string } }): Promise<EventRecord>;
}

export interface RawCapable {
  $executeRawUnsafe(sql: string, ...values: unknown[]): Promise<number>;
  $queryRawUnsafe<T = unknown>(sql: string, ...values: unknown[]): Promise<T>;
}

const globalForPrisma = globalThis as unknown as { prismaClient?: PrismaClient };
const client = globalForPrisma.prismaClient ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prismaClient = client;

const prisma = client as unknown as { lead: LeadDelegate; event: EventDelegate; $transaction<T>(fn: (tx: RawCapable) => Promise<T>): Promise<T> } & RawCapable;
export default prisma;
