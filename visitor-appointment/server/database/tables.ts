import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
  index,
  uniqueIndex,
  foreignKey,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const visitee = pgTable(
  'visitee',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 100 }).notNull(),
    department: varchar('department', { length: 100 }).notNull(),
    phone: varchar('phone', { length: 20 }).notNull(),
    status: varchar('status', { length: 20 }).notNull().default('active'),
    createdAt: timestamp('created_at', { precision: 3, mode: 'date' })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    createdBy: varchar('created_by', { length: 100 }),
    updatedAt: timestamp('updated_at', { precision: 3, mode: 'date' })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedBy: varchar('updated_by', { length: 100 }),
  },
  (table) => [
    index('idx_visitee_status').on(table.status),
    index('idx_visitee_department').on(table.department),
  ],
);

export const visitRule = pgTable('visit_rule', {
  id: uuid('id').primaryKey().defaultRandom(),
  dailyMaxVisitors: integer('daily_max_visitors').notNull().default(50),
  visitStartTime: varchar('visit_start_time', { length: 10 })
    .notNull()
    .default('09:00'),
  visitEndTime: varchar('visit_end_time', { length: 10 })
    .notNull()
    .default('18:00'),
  maxCompanions: integer('max_companions').notNull().default(5),
  maxAdvanceDays: integer('max_advance_days').notNull().default(7),
  createdAt: timestamp('created_at', { precision: 3, mode: 'date' })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  createdBy: varchar('created_by', { length: 100 }),
  updatedAt: timestamp('updated_at', { precision: 3, mode: 'date' })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updatedBy: varchar('updated_by', { length: 100 }),
});

export const appointment = pgTable(
  'appointment',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    appointmentNo: varchar('appointment_no', { length: 50 }).notNull().unique(),
    visitorName: varchar('visitor_name', { length: 100 }).notNull(),
    idCard: varchar('id_card', { length: 20 }).notNull(),
    phone: varchar('phone', { length: 20 }).notNull(),
    visiteeId: uuid('visitee_id').notNull(),
    purpose: text('purpose').notNull(),
    expectedVisitTime: timestamp('expected_visit_time', {
      precision: 3,
      mode: 'date',
    }).notNull(),
    companionCount: integer('companion_count').notNull().default(0),
    status: varchar('status', { length: 20 }).notNull().default('pending'),
    rejectReason: text('reject_reason'),
    actualArrivalTime: timestamp('actual_arrival_time', {
      precision: 3,
      mode: 'date',
    }),
    actualLeaveTime: timestamp('actual_leave_time', {
      precision: 3,
      mode: 'date',
    }),
    approver: varchar('approver', { length: 100 }),
    approveTime: timestamp('approve_time', { precision: 3, mode: 'date' }),
    createdAt: timestamp('created_at', { precision: 3, mode: 'date' })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    createdBy: varchar('created_by', { length: 100 }),
    updatedAt: timestamp('updated_at', { precision: 3, mode: 'date' })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedBy: varchar('updated_by', { length: 100 }),
  },
  (table) => [
    uniqueIndex('appointment_appointment_no_key').on(table.appointmentNo),
    index('idx_appointment_status').on(table.status),
    index('idx_appointment_visitee_id').on(table.visiteeId),
    index('idx_appointment_expected_visit_time').on(table.expectedVisitTime),
    index('idx_appointment_phone').on(table.phone),
    index('idx_appointment_visitor_name').on(table.visitorName),
    foreignKey({
      columns: [table.visiteeId],
      foreignColumns: [visitee.id],
      name: 'appointment_visitee_id_fkey',
    }),
  ],
);

export type Visitee = typeof visitee.$inferSelect;
export type VisiteeInsert = typeof visitee.$inferInsert;
export type VisitRule = typeof visitRule.$inferSelect;
export type VisitRuleInsert = typeof visitRule.$inferInsert;
export type Appointment = typeof appointment.$inferSelect;
export type AppointmentInsert = typeof appointment.$inferInsert;

export const appointmentTable = appointment;
export const visitRuleTable = visitRule;
export const visiteeTable = visitee;
