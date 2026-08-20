-- 访客预约管理系统数据库初始化脚本
-- PostgreSQL 14+

-- ============================================
-- 被访人表
-- ============================================
CREATE TABLE IF NOT EXISTS visitee (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_by VARCHAR(100)
);

CREATE INDEX IF NOT EXISTS idx_visitee_status ON visitee(status);
CREATE INDEX IF NOT EXISTS idx_visitee_department ON visitee(department);

-- ============================================
-- 访问规则表
-- ============================================
CREATE TABLE IF NOT EXISTS visit_rule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    daily_max_visitors INTEGER NOT NULL DEFAULT 50,
    visit_start_time VARCHAR(10) NOT NULL DEFAULT '09:00',
    visit_end_time VARCHAR(10) NOT NULL DEFAULT '18:00',
    max_companions INTEGER NOT NULL DEFAULT 5,
    max_advance_days INTEGER NOT NULL DEFAULT 7,
    created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_by VARCHAR(100)
);

-- ============================================
-- 预约表
-- ============================================
CREATE TABLE IF NOT EXISTS appointment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_no VARCHAR(50) NOT NULL UNIQUE,
    visitor_name VARCHAR(100) NOT NULL,
    id_card VARCHAR(20) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    visitee_id UUID NOT NULL,
    purpose TEXT NOT NULL,
    expected_visit_time TIMESTAMPTZ(3) NOT NULL,
    companion_count INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    reject_reason TEXT,
    actual_arrival_time TIMESTAMPTZ(3),
    actual_leave_time TIMESTAMPTZ(3),
    approver VARCHAR(100),
    approve_time TIMESTAMPTZ(3),
    created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_by VARCHAR(100),
    CONSTRAINT appointment_visitee_id_fkey FOREIGN KEY (visitee_id) REFERENCES visitee(id)
);

CREATE UNIQUE INDEX IF NOT EXISTS appointment_appointment_no_key ON appointment(appointment_no);
CREATE INDEX IF NOT EXISTS idx_appointment_status ON appointment(status);
CREATE INDEX IF NOT EXISTS idx_appointment_visitee_id ON appointment(visitee_id);
CREATE INDEX IF NOT EXISTS idx_appointment_expected_visit_time ON appointment(expected_visit_time);
CREATE INDEX IF NOT EXISTS idx_appointment_phone ON appointment(phone);
CREATE INDEX IF NOT EXISTS idx_appointment_visitor_name ON appointment(visitor_name);

-- ============================================
-- 初始数据
-- ============================================

-- 初始访问规则
INSERT INTO visit_rule (daily_max_visitors, visit_start_time, visit_end_time, max_companions, max_advance_days)
VALUES (50, '09:00', '18:00', 5, 7)
ON CONFLICT DO NOTHING;

-- 示例被访人数据
INSERT INTO visitee (name, department, phone, status) VALUES
    ('张伟', '技术部', '13800138001', 'active'),
    ('李娜', '市场部', '13800138002', 'active'),
    ('王强', '人事部', '13800138003', 'active'),
    ('刘芳', '财务部', '13800138004', 'active'),
    ('陈明', '行政部', '13800138005', 'active')
ON CONFLICT DO NOTHING;
