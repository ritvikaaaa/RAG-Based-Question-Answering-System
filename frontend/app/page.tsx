"use client";

import { useState } from "react";
import { DocumentUpload } from "@/components/document-upload";
import { QuerySection } from "@/components/query-section";
import { FileText, Sparkles, Zap, Shield } from "lucide-react";

export default function Home() {
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/3 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-foreground tracking-tight">
                  RAG Document Q&A
                </h1>
                <p className="text-xs text-muted-foreground hidden sm:block">
                  Intelligent document analysis
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {documentId ? (
                <div className="flex items-center gap-2 rounded-full bg-success/10 border border-success/20 px-3 py-1.5">
                  <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
                  <span className="text-xs font-medium text-success">
                    Document Ready
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5">
                  <div className="h-2 w-2 rounded-full bg-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground">
                    No Document
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section - Only show when no document */}
        {!documentId && (
          <div className="text-center mb-12 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 text-balance">
              Ask questions about your documents
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
              Upload a PDF or text file and get instant, intelligent answers
              powered by advanced AI retrieval technology.
            </p>

            {/* Feature Pills */}
            <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-card border border-border px-4 py-2">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-sm text-foreground">Fast Responses</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-card border border-border px-4 py-2">
                <FileText className="h-4 w-4 text-primary" />
                <span className="text-sm text-foreground">PDF & TXT Support</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-card border border-border px-4 py-2">
                <Shield className="h-4 w-4 text-primary" />
                <span className="text-sm text-foreground">Private & Secure</span>
              </div>
            </div>
          </div>
        )}

        {/* Two Column Layout */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div
            className={`${documentId ? "lg:col-span-1" : "lg:col-span-2 max-w-2xl mx-auto w-full"}`}
          >
            <DocumentUpload
              onUploadSuccess={setDocumentId}
              isUploading={isUploading}
              setIsUploading={setIsUploading}
            />
          </div>

          {/* Query Section - Always visible but disabled when no document */}
          {documentId && (
            <div className="lg:col-span-1 animate-in fade-in-0 slide-in-from-right-4 duration-500">
              <QuerySection
                documentId={documentId}
                isDocumentUploading={isUploading}
              />
            </div>
          )}
        </div>

        {/* Instructions Section - Show when document is uploaded */}
        {documentId && (
          <div className="mt-12 animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-200">
            <div className="rounded-xl border border-border bg-card/30 backdrop-blur-sm p-6">
              <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                Tips for better results
              </h3>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">
                    Be specific
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Ask clear, focused questions for more accurate answers.
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">
                    Use context
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Reference specific sections or topics from your document.
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">
                    Iterate
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Follow up on answers to explore topics in depth.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative border-t border-border/50 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">
              Powered by retrieval-augmented generation
            </p>
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted-foreground">
                Built with AI
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
