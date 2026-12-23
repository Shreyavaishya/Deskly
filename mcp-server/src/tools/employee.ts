
import {
  pool,
  getEmployeeCode,
} from "../config/database.js";

export async function getEmployeeProfile() {
  const result = await pool.query(
    `
    SELECT
      employee_code,
      full_name,
      department,
      designation
    FROM employees
    WHERE employee_code = $1
    LIMIT 1
    `,
    [getEmployeeCode()]
  );

  if (result.rows.length === 0) {
    return {
      success: false,
      message: "Employee profile not found.",
    };
  }

  return {
    success: true,
    employee: result.rows[0],
  };
}
