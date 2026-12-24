-- Deskly database schema
-- PostgreSQL with pgvector

BEGIN;

CREATE EXTENSION IF NOT EXISTS vector;

-- Employees

CREATE TABLE IF NOT EXISTS employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_code VARCHAR NOT NULL UNIQUE,
    full_name VARCHAR NOT NULL,
    email VARCHAR NOT NULL UNIQUE,
    department VARCHAR NOT NULL,
    designation VARCHAR NOT NULL,
    joining_date DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Employee leave balances

CREATE TABLE IF NOT EXISTS leave_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    employee_id UUID NOT NULL
        REFERENCES employees(id) ON DELETE CASCADE,

    leave_type VARCHAR NOT NULL,

    total_days NUMERIC NOT NULL
        CHECK (total_days >= 0),

    used_days NUMERIC NOT NULL DEFAULT 0,

    remaining_days NUMERIC
        GENERATED ALWAYS AS (
            total_days - used_days
        ) STORED,

    year INTEGER NOT NULL DEFAULT 2026,

    CHECK (
        used_days >= 0
        AND used_days <= total_days
    ),

    UNIQUE (employee_id, leave_type, year)
);

-- HR and IT policy documents

CREATE TABLE IF NOT EXISTS policy_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title VARCHAR NOT NULL,

    category VARCHAR NOT NULL
        CHECK (category IN ('HR', 'IT')),

    source VARCHAR NOT NULL UNIQUE,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Document chunks and vector embeddings

CREATE TABLE IF NOT EXISTS policy_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    document_id UUID NOT NULL
        REFERENCES policy_documents(id)
        ON DELETE CASCADE,

    content TEXT NOT NULL,

    chunk_index INTEGER NOT NULL,

    embedding VECTOR(768),

    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE (document_id, chunk_index)
);

-- Employee support tickets

CREATE TABLE IF NOT EXISTS support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    employee_id UUID NOT NULL
        REFERENCES employees(id),

    subject VARCHAR NOT NULL,

    description TEXT NOT NULL,

    category VARCHAR NOT NULL
        CHECK (category IN ('HR', 'IT')),

    priority VARCHAR DEFAULT 'medium'
        CHECK (
            priority IN ('low', 'medium', 'high')
        ),

    status VARCHAR DEFAULT 'open'
        CHECK (
            status IN (
                'open',
                'in_progress',
                'resolved'
            )
        ),

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Database indexes

CREATE INDEX IF NOT EXISTS idx_leave_employee
    ON leave_balances(employee_id);

CREATE INDEX IF NOT EXISTS idx_policy_chunks_document
    ON policy_chunks(document_id);

CREATE INDEX IF NOT EXISTS idx_ticket_employee
    ON support_tickets(employee_id);

COMMIT;