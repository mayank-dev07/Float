import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { createHash } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

export interface AuditInput {
  tenantId?: string | null;
  actorType: 'USER' | 'PRINCIPAL' | 'API_KEY' | 'SYSTEM';
  actorId?: string | null;
  actorRole?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  meta?: Record<string, unknown>;
  ip?: string | null;
}

function canonical(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value ?? null);
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  const obj = value as Record<string, unknown>;
  return `{${Object.keys(obj)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canonical(obj[k])}`)
    .join(',')}}`;
}

/** Insert-only, per-tenant hash-chained audit log. There is deliberately no update/delete. */
@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  static computeHash(prevHash: string, e: AuditInput & { createdAt: Date }): string {
    const body = canonical({
      tenantId: e.tenantId ?? null,
      actorType: e.actorType,
      actorId: e.actorId ?? null,
      actorRole: e.actorRole ?? null,
      action: e.action,
      entity: e.entity,
      entityId: e.entityId ?? null,
      meta: e.meta ?? null,
      createdAt: e.createdAt.toISOString(),
    });
    return createHash('sha256').update(prevHash + body).digest('hex');
  }

  async record(input: AuditInput) {
    return this.prisma.$transaction(async (tx) => {
      const scope = input.tenantId ?? 'platform';
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${scope}))`;
      const last = await tx.auditEvent.findFirst({
        where: { tenantId: input.tenantId ?? null },
        orderBy: { id: 'desc' },
        select: { hash: true },
      });
      const prevHash = last?.hash ?? 'GENESIS';
      const createdAt = new Date();
      const hash = AuditService.computeHash(prevHash, { ...input, createdAt });
      return tx.auditEvent.create({
        data: {
          tenantId: input.tenantId ?? null,
          actorType: input.actorType,
          actorId: input.actorId ?? null,
          actorRole: input.actorRole ?? null,
          action: input.action,
          entity: input.entity,
          entityId: input.entityId ?? null,
          meta: (input.meta ?? undefined) as Prisma.InputJsonValue | undefined,
          ip: input.ip ?? null,
          createdAt,
          prevHash,
          hash,
        },
      });
    });
  }

  /** Recompute the chain for a tenant; returns the first broken id if tampered. */
  async verify(tenantId: string | null) {
    const rows = await this.prisma.auditEvent.findMany({ where: { tenantId }, orderBy: { id: 'asc' } });
    let prev = 'GENESIS';
    for (const r of rows) {
      const expected = AuditService.computeHash(prev, {
        tenantId: r.tenantId,
        actorType: r.actorType as AuditInput['actorType'],
        actorId: r.actorId,
        actorRole: r.actorRole,
        action: r.action,
        entity: r.entity,
        entityId: r.entityId,
        meta: (r.meta ?? undefined) as Record<string, unknown> | undefined,
        createdAt: r.createdAt,
      });
      if (r.prevHash !== prev || r.hash !== expected) {
        return { ok: false, checked: rows.length, firstBrokenId: r.id.toString() };
      }
      prev = r.hash;
    }
    return { ok: true, checked: rows.length };
  }
}
