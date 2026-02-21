import React from "react";
import PlateNumberInput from "@/components/PlateNumberInput";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const PlateNumberProcessor = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-mint-50 to-mint-100 px-4 py-8 md:px-0">
      <div className="max-w-3xl mx-auto animate-fade-in">
        <header className="flex items-center justify-between mb-10">
          <h1 className="text-4xl font-bold text-slate-800">NICON Fetcher</h1>
          <Link to="/">
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <ArrowLeft size={16} /> Back to Search
            </Button>
          </Link>
        </header>

        <main>
          <PlateNumberInput />
        </main>
      </div>
    </div>
  );
};

export default PlateNumberProcessor;
