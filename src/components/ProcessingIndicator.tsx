
import React from "react";
import { Progress } from "@/components/ui/progress";

interface ProcessingIndicatorProps {
  currentItem: number;
  totalItems: number;
  status: "processing" | "saving" | "completed" | "error" | "idle";
  errorMessage?: string;
  batchesCompleted?: number;
}

const ProcessingIndicator: React.FC<ProcessingIndicatorProps> = ({
  currentItem,
  totalItems,
  status,
  errorMessage,
  batchesCompleted = 0,
}) => {
  const progress = totalItems > 0 ? (currentItem / totalItems) * 100 : 0;

  const getStatusText = () => {
    switch (status) {
      case "idle":
        return "Ready to process";
      case "processing":
        return `Processing plate ${currentItem} of ${totalItems}`;
      case "saving":
        return "Saving results to Airtable...";
      case "completed":
        return "Processing completed!";
      case "error":
        return errorMessage || "An error occurred";
      default:
        return "";
    }
  };

  return (
    <div className="glass-card p-6 rounded-xl animate-fade-in">
      <div className="mb-2 flex justify-between items-center">
        <h3 className="font-medium text-slate-700">{getStatusText()}</h3>
        <span className="text-sm font-medium text-mint-600">
          {Math.round(progress)}%
        </span>
      </div>

      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-mint-400 to-mint-500 h-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {status === "completed" && (
        <div className="mt-4 text-center animate-fade-in">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-mint-100 text-mint-600 mb-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <p className="text-slate-600">
            All plate numbers have been processed successfully!
          </p>
        </div>
      )}

      {status === "error" && (
        <div className="mt-4 text-center animate-fade-in">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 text-red-600 mb-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
          <p className="text-red-600">
            {errorMessage || "An error occurred during processing."}
          </p>
        </div>
      )}

      {batchesCompleted > 0 && (
        <div className="mt-4 text-center">
          <p className="text-sm text-slate-600">
            Batches completed: {batchesCompleted}
          </p>
        </div>
      )}
    </div>
  );
};

export default ProcessingIndicator;
