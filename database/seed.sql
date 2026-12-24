-- Deskly fictional employee seed data
-- No real employee information is included.

BEGIN;

INSERT INTO employees (
    employee_code,
    full_name,
    email,
    department,
    designation,
    joining_date
)
VALUES
(
    'EMP001',
    'Aarav Sharma',
    'aarav.sharma@example.com',
    'Engineering',
    'Software Engineer',
    '2024-01-15'
),
(
    'EMP002',
    'Priya Mehta',
    'priya.mehta@example.com',
    'HR',
    'HR Manager',
    '2023-06-12'
),
(
    'EMP003',
    'Rohan Patel',
    'rohan.patel@example.com',
    'IT',
    'IT Support Engineer',
    '2024-03-18'
),
(
    'EMP004',
    'Ananya Singh',
    'ananya.singh@example.com',
    'Design',
    'Product Designer',
    '2024-07-01'
),
(
    'EMP005',
    'Kabir Verma',
    'kabir.verma@example.com',
    'Finance',
    'Finance Analyst',
    '2025-02-10'
)
ON CONFLICT (employee_code) DO NOTHING;

-- Leave balances for demo employees

INSERT INTO leave_balances (
    employee_id,
    leave_type,
    total_days,
    used_days,
    year
)
SELECT
    e.id,
    balances.leave_type,
    balances.total_days,
    CASE
        WHEN e.employee_code = 'EMP002'
             AND balances.leave_type = 'Annual Leave'
        THEN 12
        ELSE balances.used_days
    END,
    EXTRACT(YEAR FROM CURRENT_DATE)::INTEGER

FROM employees e

CROSS JOIN (
    VALUES
        ('Annual Leave', 20, 8),
        ('Sick Leave', 12, 3),
        ('Casual Leave', 10, 4)
) AS balances (
    leave_type,
    total_days,
    used_days
)

WHERE e.employee_code IN (
    'EMP001',
    'EMP002',
    'EMP003',
    'EMP004',
    'EMP005'
)

ON CONFLICT (
    employee_id,
    leave_type,
    year
) DO NOTHING;

COMMIT;