
import { z } from "zod";
import { pool, getEmployeeCode } from "../config/database.js";

export const CreateTicketSchema = z.object({
  subject: z.string().trim().min(5).max(150),

  description: z.string().trim().min(10).max(2000),

  category: z.enum(["HR", "IT"]),

  priority: z
    .enum(["low", "medium", "high"])
    .default("medium"),

  confirmed: z.literal(true),
});

export type CreateTicketInput = z.infer<
  typeof CreateTicketSchema
>;

export async function createSupportTicket(
  input: CreateTicketInput
) {
  const data = CreateTicketSchema.parse(input);

  const employeeCode = getEmployeeCode();

  const result = await pool.query(
    `
    INSERT INTO support_tickets (
      employee_id,
      subject,
      description,
      category,
      priority,
      status
    )
    SELECT
      id,
      $2,
      $3,
      $4,
      $5,
      'open'
    FROM employees
    WHERE employee_code = $1
    RETURNING
      id,
      subject,
      description,
      category,
      priority,
      status,
      created_at
    `,
    [
      employeeCode,
      data.subject,
      data.description,
      data.category,
      data.priority,
    ]
  );

  if (result.rows.length === 0) {
    throw new Error("Employee record not found.");
  }

  return {
    success: true,
    message: "Support ticket created successfully.",
    ticket: result.rows[0],
  };
}