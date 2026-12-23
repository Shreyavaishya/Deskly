
import {
  pool,
  getEmployeeCode,
} from "../config/database.js";

export async function getLeaveBalance() {
  const year = new Date().getFullYear();

  const result = await pool.query(
    `
    SELECT
      lb.leave_type,
      lb.total_days,
      lb.used_days,
      lb.remaining_days,
      lb.year
    FROM leave_balances lb
    JOIN employees e
      ON e.id = lb.employee_id
    WHERE e.employee_code = $1
      AND lb.year = $2
    ORDER BY lb.leave_type
    `,
    [getEmployeeCode(), year]
  );

  if (result.rows.length === 0) {
    return {
      success: false,
      message: "No leave balance records found.",
    };
  }

  return {
    success: true,
    year,
    balances: result.rows,
  };
}
