"use client";

import React from "react"

import { useState, useRef, useEffect } from "react";
import { Send, Loader2, Sparkles, Clock, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

interface QueryResponse {
  answer: string;
  similarity_scores: number[];
  latency_ms: number;
}

interface Message {
  id: string;
  type: "question" | "answer";
  content: string;
  metadata?: {
    similarity_scores: number[];
    latency_ms: number;
  };
}

interface QuerySectionProps {
  documentId: string | null;
  isDocumentUploading: boolean;
}

export function QuerySection({
  documentId,
  isDocumentUploading,
}: QuerySectionProps) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !documentId || isLoading) return;

    const userQuestion = question.trim();
    setQuestion("");
    setIsLoading(true);

    // Add user question to messages
    const questionId = Date.now().toString();
    setMessages((prev) => [
      ...prev,
      { id: questionId, type: "question", content: userQuestion },
    ]);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
      const response = await fetch(`${apiUrl}/query/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userQuestion, top_k: 3, document_id: documentId }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.detail ?? "Query failed");
      }

      const data: QueryResponse = await response.json();

      // Add answer to messages
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          type: "answer",
          content: data.answer,
          metadata: {
            similarity_scores: data.similarity_scores,
            latency_ms: data.latency_ms,
          },
        },
      ]);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Something went wrong. Please try again.";
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          type: "answer",
          content: `⚠️ ${msg}`,
        },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const isDisabled = !documentId || isDocumentUploading;

  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-foreground">
          Ask a Question
        </h2>
        <p className="text-sm text-muted-foreground">
          {isDisabled
            ? "Upload a document first to start asking questions"
            : "Ask anything about your uploaded document"}
        </p>
      </div>

      {/* Messages Area */}
      <div
        className={cn(
          "flex-1 rounded-xl border border-border bg-card/30 backdrop-blur-sm overflow-hidden",
          "flex flex-col min-h-[400px] max-h-[600px]"
        )}
      >
        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="rounded-full bg-secondary/80 p-4 mb-4">
              <Sparkles className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-base font-medium text-foreground mb-2">
              {isDisabled ? "Waiting for document" : "Ready to answer"}
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              {isDisabled
                ? "Upload a document to unlock intelligent Q&A capabilities"
                : "Your document is loaded. Ask any question and get instant AI-powered answers."}
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "animate-in fade-in-0 slide-in-from-bottom-2 duration-300",
                  message.type === "question" && "flex justify-end"
                )}
              >
                {message.type === "question" ? (
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-3">
                    <p className="text-sm text-primary-foreground">
                      {message.content}
                    </p>
                  </div>
                ) : (
                  <div className="max-w-[85%]">
                    <div className="rounded-2xl rounded-bl-md bg-secondary/80 px-4 py-3 mb-2">
                      <FormattedAnswer content={message.content} />
                    </div>
                    {message.metadata && (
                      <MetadataDisplay metadata={message.metadata} />
                    )}
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
                <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-secondary/80 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 text-primary animate-spin" />
                    <span className="text-sm text-muted-foreground">
                      Analyzing document...
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}

        {/* Input Area */}
        <div className="border-t border-border p-4 bg-card/50">
          <form onSubmit={handleSubmit} className="relative">
            <textarea
              ref={inputRef}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                isDisabled
                  ? "Upload a document first..."
                  : "Ask a question about your document..."
              }
              disabled={isDisabled || isLoading}
              rows={1}
              className={cn(
                "w-full resize-none rounded-xl border border-border bg-input",
                "px-4 py-3 pr-12 text-sm text-foreground placeholder:text-muted-foreground",
                "focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-all duration-200"
              )}
              style={{ minHeight: "48px", maxHeight: "120px" }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = "48px";
                target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
              }}
            />
            <button
              type="submit"
              disabled={isDisabled || isLoading || !question.trim()}
              className={cn(
                "absolute right-2 top-1/2 -translate-y-1/2",
                "rounded-lg p-2 transition-all duration-200",
                "disabled:opacity-30 disabled:cursor-not-allowed",
                question.trim() && !isDisabled && !isLoading
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "bg-secondary text-muted-foreground"
              )}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function FormattedAnswer({ content }: { content: string }) {
  // Split on newlines and render numbered lists and plain paragraphs cleanly
  const lines = content.split("\n");

  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ol key={elements.length} className="list-decimal list-inside space-y-1 text-sm text-secondary-foreground">
          {listItems.map((item, i) => (
            <li key={i} className="leading-relaxed">{item}</li>
          ))}
        </ol>
      );
      listItems = [];
    }
  };

  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      return;
    }
    // Match "1. " "2. " etc
    const numberedMatch = trimmed.match(/^\d+\.\s+(.+)/);
    if (numberedMatch) {
      listItems.push(numberedMatch[1]);
    } else {
      flushList();
      elements.push(
        <p key={elements.length} className="text-sm text-secondary-foreground leading-relaxed">
          {trimmed}
        </p>
      );
    }
  });

  flushList();

  return <div className="space-y-2">{elements}</div>;
}

function MetadataDisplay({
  metadata,
}: {
  metadata: { similarity_scores: number[]; latency_ms: number };
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 pl-1">
      {/* Latency Badge */}
      <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary/60 px-2.5 py-1">
        <Clock className="h-3 w-3 text-muted-foreground" />
        <span className="text-xs text-muted-foreground font-medium">
          {metadata.latency_ms}ms
        </span>
      </div>

      {/* Similarity Scores */}
      <div className="inline-flex items-center gap-2 rounded-full bg-secondary/60 px-2.5 py-1">
        <BarChart3 className="h-3 w-3 text-muted-foreground" />
        <div className="flex items-center gap-1.5">
          {metadata.similarity_scores.map((score, index) => (
            <div key={index} className="flex items-center gap-1">
              <div className="h-1.5 w-8 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${Math.min(score * 100, 100)}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">
                {(score * 100).toFixed(0)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}