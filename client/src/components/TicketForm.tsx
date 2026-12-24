
"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";

import {
  Ticket as TicketIcon,
  ShieldCheck,
  ArrowUpRight,
  LoaderCircle,
  CheckCircle2,
  X,
  AlertCircle,
} from "lucide-react";

import { createTicket } from "@/lib/api";
import type {
  TicketInput,
  TicketResponse,
} from "@/types/ticket";

interface TicketFormProps {
  initialDescription?: string;
  onClose: () => void;
}

export default function TicketForm({
  initialDescription = "",
  onClose,
}: TicketFormProps) {
  const [subject, setSubject] = useState("");
  const [description, setDescription] =
    useState(initialDescription);

  const [category, setCategory] =
    useState<TicketInput["category"]>("IT");

  const [priority, setPriority] =
    useState<TicketInput["priority"]>("medium");

  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] =
    useState<TicketResponse | null>(null);

  const busy = useRef(false);

  const valid =
    subject.trim().length >= 5 &&
    description.trim().length >= 10 &&
    confirmed;

  const fieldClass =
    "w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-blue-100";

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!valid || busy.current || result) return;

    busy.current = true;
    setLoading(true);
    setError("");

    try {
      const response = await createTicket({
        subject: subject.trim(),
        description: description.trim(),
        category,
        priority,
        confirmed: true,
      });

      setResult(response);
      setSubject("");
      setDescription("");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to confirm ticket creation."
      );

      setConfirmed(false);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  if (result) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-border bg-surface p-4 sm:p-6"
      >
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={25} />
          </div>

          <div>
            <h2 className="font-semibold">
              Ticket created successfully
            </h2>
            <p className="text-sm text-muted">
              Your request has been recorded.
            </p>
          </div>
        </div>

        <h3 className="text-xl font-semibold">
          {result.ticket.subject}
        </h3>

        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">
          {result.ticket.description}
        </p>

        <div className="my-6 grid grid-cols-3 gap-3 border-y border-border py-5">
          {[
            ["Category", result.ticket.category],
            ["Priority", result.ticket.priority],
            ["Status", result.ticket.status],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-xs text-muted">
                {label}
              </p>
              <p className="mt-1 text-sm font-medium capitalize">
                {value}
              </p>
            </div>
          ))}
        </div>

        <p className="text-xs text-muted">Ticket ID</p>

        <p className="mt-1 break-all font-mono text-xs">
          {result.ticket.id}
        </p>

        {result.piiRedacted && (
          <div className="mt-5 flex items-center gap-2 rounded-lg bg-primary-soft p-3 text-xs text-primary">
            <ShieldCheck size={17} />
            Detected sensitive information was redacted.
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-6 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-hover"
        >
          Done
        </button>
      </motion.section>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
    >
      <div className="mb-7 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <TicketIcon size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold">
              Create support ticket
            </h2>
            <p className="text-xs text-muted">
              Review your request before submitting.
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          disabled={loading}
          aria-label="Close ticket form"
          className="rounded-lg p-2 text-muted hover:bg-surface-secondary disabled:opacity-40"
        >
          <X size={19} />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <fieldset
          disabled={loading}
          className="space-y-5 disabled:opacity-70"
        >
          <label className="block">
            <span className="mb-2 block text-sm font-medium">
              Subject
            </span>

            <input
              value={subject}
              onChange={(event) =>
                setSubject(event.target.value)
              }
              placeholder="e.g. VPN connection issue"
              minLength={5}
              maxLength={150}
              required
              className={fieldClass}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium">
              Description
            </span>

            <textarea
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Describe the issue you are experiencing..."
              minLength={10}
              maxLength={2000}
              rows={4}
              required
              className={`${fieldClass} resize-y`}
            />

            <span className="mt-1 block text-right text-xs text-muted">
              {description.length}/2000
            </span>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium">
                Category
              </span>

              <select
                value={category}
                onChange={(event) =>
                  setCategory(
                    event.target.value as TicketInput["category"]
                  )
                }
                className={fieldClass}
              >
                <option value="IT">IT Support</option>
                <option value="HR">Human Resources</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">
                Priority
              </span>

              <select
                value={priority}
                onChange={(event) =>
                  setPriority(
                    event.target.value as TicketInput["priority"]
                  )
                }
                className={fieldClass}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-surface-secondary p-4">
            <ShieldCheck
              size={20}
              className="shrink-0 text-primary"
            />

            <p className="text-xs leading-relaxed text-muted">
              Detected sensitive information is redacted
              before storage. Do not include passwords,
              credentials or confidential information.
            </p>
          </div>

          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) =>
                setConfirmed(event.target.checked)
              }
              required
              className="mt-1 size-4 accent-blue-600"
            />

            <span className="text-sm leading-relaxed">
              I have reviewed these details and confirm
              that I want to create this support ticket.
            </span>
          </label>
        </fieldset>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle
              size={18}
              className="shrink-0"
            />
            {error}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border border-border px-5 py-3 text-sm font-medium disabled:opacity-40"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={!valid || loading}
            className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-40"
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
                Creating ticket...
              </>
            ) : (
              <>
                Confirm &amp; create
                <ArrowUpRight size={17} />
              </>
            )}
          </button>
        </div>
      </form>
    </motion.section>
  );
}
