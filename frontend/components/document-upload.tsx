"use client";

import React from "react";
import { useCallback, useState } from "react";
import { Upload, FileText, CheckCircle2, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DocumentUploadProps {
  onUploadSuccess: (documentId: string) => void;
  isUploading: boolean;
  setIsUploading: (uploading: boolean) => void;
}

type UploadState = "idle" | "uploading" | "processing" | "success" | "error";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
const POLL_INTERVAL_MS = 1500;
const POLL_TIMEOUT_MS = 120_000; // 2 min max wait

async function pollIngestionStatus(documentId: string): Promise<void> {
  const deadline = Date.now() + POLL_TIMEOUT_MS;

  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));

    const res = await fetch(`${API_URL}/documents/${documentId}/status`);
    if (!res.ok) throw new Error("Failed to check ingestion status");

    const data = await res.json();

    if (data.state === "done") return;
    if (data.state === "failed") {
      throw new Error(data.detail || "Document ingestion failed");
    }
    // state is "pending" or "processing" — keep polling
  }

  throw new Error("Document processing timed out");
}

export function DocumentUpload({
  onUploadSuccess,
  isUploading,
  setIsUploading,
}: DocumentUploadProps) {
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState("");

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  }, []);

  const uploadFile = async (file: File) => {
    setIsUploading(true);
    setUploadState("uploading");
    setFileName(file.name);
    setError(null);
    setUploadProgress(0);
    setStatusLabel("Uploading...");

    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) { clearInterval(progressInterval); return 90; }
        return prev + 10;
      });
    }, 100);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API_URL}/documents/upload`, {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.detail ?? "Upload failed");
      }

      const data = await response.json();
      setUploadProgress(100);
      setUploadState("processing");
      setStatusLabel("Processing document...");

      // Poll until ingestion is actually done — no more blind wait
      await pollIngestionStatus(data.document_id);

      setUploadState("success");
      setStatusLabel("");
      onUploadSuccess(data.document_id);
    } catch (err) {
      clearInterval(progressInterval);
      setUploadState("error");
      setStatusLabel("");
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const files = e.dataTransfer.files;
    if (files?.[0]) {
      const file = files[0];
      if (
        file.type === "application/pdf" ||
        file.type === "text/plain" ||
        file.name.endsWith(".txt")
      ) {
        uploadFile(file);
      } else {
        setError("Please upload a PDF or TXT file");
        setUploadState("error");
      }
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) uploadFile(e.target.files[0]);
  };

  const resetUpload = () => {
    setUploadState("idle");
    setFileName(null);
    setError(null);
    setUploadProgress(0);
    setStatusLabel("");
  };

  return (
    <div className="w-full">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Document Upload</h2>
          <p className="text-sm text-muted-foreground">
            Upload a PDF or TXT file to begin analysis
          </p>
        </div>
        {uploadState === "success" && (
          <button
            onClick={resetUpload}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
            Upload new
          </button>
        )}
      </div>

      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={cn(
          "relative rounded-xl border-2 border-dashed transition-all duration-300 ease-out",
          "bg-card/50 backdrop-blur-sm",
          dragActive ? "border-primary bg-primary/5 scale-[1.02]" : "border-border hover:border-muted-foreground/50",
          uploadState === "success" && "border-success bg-success/5",
          uploadState === "error" && "border-destructive bg-destructive/5",
          isUploading && "pointer-events-none"
        )}
      >
        <input
          type="file"
          accept=".pdf,.txt,application/pdf,text/plain"
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          disabled={isUploading}
        />

        <div className="flex flex-col items-center justify-center py-12 px-6">
          {uploadState === "idle" && (
            <>
              <div className={cn("mb-4 rounded-full p-4 transition-all duration-300", "bg-secondary/80", dragActive && "bg-primary/20 scale-110")}>
                <Upload className={cn("h-8 w-8 transition-colors", dragActive ? "text-primary" : "text-muted-foreground")} />
              </div>
              <p className="text-base font-medium text-foreground mb-1">
                {dragActive ? "Drop your file here" : "Drag and drop your file"}
              </p>
              <p className="text-sm text-muted-foreground mb-4">or click to browse</p>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                  <FileText className="h-3 w-3" /> PDF
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                  <FileText className="h-3 w-3" /> TXT
                </span>
              </div>
            </>
          )}

          {(uploadState === "uploading" || uploadState === "processing") && (
            <div className="w-full max-w-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="rounded-lg bg-secondary p-2.5">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{fileName}</p>
                  <p className="text-xs text-muted-foreground">{statusLabel}</p>
                </div>
                <Loader2 className="h-5 w-5 text-primary animate-spin" />
              </div>
              <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300 ease-out",
                    uploadState === "processing" ? "bg-primary animate-pulse w-full" : "bg-primary"
                  )}
                  style={{ width: uploadState === "uploading" ? `${uploadProgress}%` : "100%" }}
                />
              </div>
            </div>
          )}

          {uploadState === "success" && (
            <div className="flex flex-col items-center animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="mb-4 rounded-full bg-success/20 p-4">
                <CheckCircle2 className="h-8 w-8 text-success" />
              </div>
              <p className="text-base font-medium text-foreground mb-1">Document ready</p>
              <p className="text-sm text-muted-foreground">{fileName}</p>
            </div>
          )}

          {uploadState === "error" && (
            <div className="flex flex-col items-center animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="mb-4 rounded-full bg-destructive/20 p-4">
                <X className="h-8 w-8 text-destructive" />
              </div>
              <p className="text-base font-medium text-foreground mb-1">Upload failed</p>
              <p className="text-sm text-destructive">{error}</p>
              <button
                onClick={resetUpload}
                className="mt-4 text-sm text-primary hover:text-primary/80 font-medium transition-colors"
              >
                Try again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
