
"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import WelcomeScreen from "@/components/WelcomeScreen";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [notice, setNotice] = useState("");

  function handleSubmit() {
    if (!question.trim()) return;

    setNotice(
      "The question input is ready. API integration is coming next."
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />

      <div className="flex-1">
        <WelcomeScreen
          question={question}
          onChange={(value) => {
            setQuestion(value);
            setNotice("");
          }}
          onSubmit={handleSubmit}
        />

        {notice && (
          <p
            role="status"
            className="mx-auto max-w-7xl px-6 pb-6 text-sm text-muted lg:px-12"
          >
            {notice}
          </p>
        )}
      </div>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-5 text-xs text-muted lg:px-12">
          <span>Deskly © 2026</span>

          <span>
            Built for a better workday.
          </span>
        </div>
      </footer>
    </div>
  );
}