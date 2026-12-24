
"use client";

import { useState } from "react";
import {
  Plus,
  AlertCircle,
  RotateCcw,
  Ticket,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import WelcomeScreen from "@/components/WelcomeScreen";
import QuestionInput from "@/components/QuestionInput";
import AnswerPanel from "@/components/AnswerPanel";
import LoadingState from "@/components/LoadingState";
import TicketForm from "@/components/TicketForm";

import { useChat } from "@/hooks/useChat";
import { useVoice } from "@/hooks/useVoice";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [showTicket, setShowTicket] = useState(false);
  const [ticketDescription, setTicketDescription] =
    useState("");

  const {
    messages,
    loading,
    error,
    pendingQuestion,
    sendQuestion,
    resetChat,
  } = useChat();

  const {
    listening,
    error: voiceError,
    startListening,
  } = useVoice();

  function handleVoice() {
    if (loading || showTicket) return;

    startListening(setQuestion);
  }

  function openTicket(description = "") {
    if (loading || listening) return;

    setTicketDescription(description.slice(0, 2000));
    setShowTicket(true);
  }

  function closeTicket() {
    setShowTicket(false);
    setTicketDescription("");
  }

  function handleSubmit() {
    if (
      !question.trim() ||
      loading ||
      listening ||
      showTicket
    ) {
      return;
    }

    const text = question.trim();

    const ticketIntent =
      /\b(create|raise|open|submit|file|log)\s+(?:(?:a|an|new|support|IT|HR|helpdesk)\s+)*ticket\b/i;

    if (ticketIntent.test(text)) {
      openTicket(text);
      setQuestion("");
      return;
    }

    setQuestion("");
    void sendQuestion(text);
  }

  function handleReset() {
    if (loading || listening || showTicket) return;

    resetChat();
    setQuestion("");
  }

  const hasConversation =
    messages.length > 0 || loading || !!error;

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />

      {/* Support ticket shortcut */}

      {!showTicket && (
        <div className="mx-auto flex w-full max-w-7xl justify-end px-6 pt-4 lg:px-12">
          <button
            type="button"
            onClick={() => openTicket()}
            disabled={loading || listening}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-primary-soft disabled:opacity-40"
          >
            <Ticket size={17} />
            Create support ticket
          </button>
        </div>
      )}

      {/* Main workspace */}

      <div className="flex-1">
        {showTicket ? (
          /* Support ticket workspace */

          <main
            id="assistant"
            className="mx-auto w-full max-w-3xl px-6 py-8"
          >
            <TicketForm
              initialDescription={ticketDescription}
              onClose={closeTicket}
            />
          </main>
        ) : !hasConversation ? (
          /* Welcome screen */

          <WelcomeScreen
            question={question}
            onChange={setQuestion}
            onSubmit={handleSubmit}
            onVoice={handleVoice}
            listening={listening}
          />
        ) : (
          /* Assistant workspace */

          <main
            id="assistant"
            className="mx-auto w-full max-w-4xl px-6 pb-12 pt-8"
          >
            <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
              <span className="font-mono text-xs uppercase tracking-widest text-muted">
                Assistant workspace
              </span>

              <button
                type="button"
                onClick={handleReset}
                disabled={loading || listening}
                className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary-soft disabled:opacity-40"
              >
                <Plus size={17} />
                New question
              </button>
            </div>

            {/* Previous answers */}

            {messages.map((message) => (
              <AnswerPanel
                key={message.id}
                message={message}
              />
            ))}

            {/* Loading state */}

            {loading && (
              <LoadingState
                question={pendingQuestion}
              />
            )}

            {/* API error state */}

            {error && (
              <div
                role="alert"
                className="my-6 rounded-xl border border-red-200 bg-red-50 p-4"
              >
                <div className="flex items-center gap-2 text-sm font-medium text-red-700">
                  <AlertCircle size={18} />
                  Unable to complete request
                </div>

                <p className="mt-2 text-sm text-red-600">
                  {error}
                </p>

                <button
                  type="button"
                  disabled={loading || listening}
                  onClick={() =>
                    void sendQuestion(pendingQuestion)
                  }
                  className="mt-4 flex items-center gap-2 text-sm font-medium text-red-700 disabled:opacity-40"
                >
                  <RotateCcw size={15} />
                  Try again
                </button>
              </div>
            )}

            {/* Question input */}

            <div className="mt-8">
              <QuestionInput
                value={question}
                onChange={setQuestion}
                onSubmit={handleSubmit}
                loading={loading}
                onVoice={handleVoice}
                listening={listening}
              />

              <p className="mt-3 text-center text-xs leading-relaxed text-muted">
                Answers are based on available company
                policies and authorized demo employee
                records. Each question is processed
                independently.
              </p>
            </div>
          </main>
        )}
      </div>

      {/* Voice recognition error */}

      {voiceError && !showTicket && (
        <div
          role="alert"
          className="mx-auto w-full max-w-4xl px-6 pb-5"
        >
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            <AlertCircle
              size={18}
              className="shrink-0"
            />

            {voiceError}
          </div>
        </div>
      )}

      {/* Footer */}

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-5 text-xs text-muted lg:px-12">
          <span>Deskly © 2026</span>
          <span>Built for a better workday.</span>
        </div>
      </footer>
    </div>
  );
}
