
export interface TicketInput {
  subject: string;
  description: string;
  category: "HR" | "IT";
  priority: "low" | "medium" | "high";
  confirmed: true;
}

export interface Ticket {
  id: string;
  subject: string;
  description: string;
  category: "HR" | "IT";
  priority: "low" | "medium" | "high";
  status: string;
  created_at: string;
}

export interface TicketResponse {
  success: true;
  message: string;
  ticket: Ticket;
  piiRedacted: boolean;
}
