
import React from "react";
import NumberSearch from "@/components/NumberSearch";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-mint-50 to-mint-100 px-4 py-8 md:px-0">
      <div className="max-w-3xl mx-auto animate-fade-in">
        <header className="flex items-center justify-between mb-10">
          <h1 className="text-4xl font-bold text-slate-800">MM-2</h1>
          <Link to="/processor">
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              Plate Processor <ArrowRight size={16} />
            </Button>
          </Link>
        </header>

        <main>
          <NumberSearch />
        </main>
      </div>
    </div>
  );
};

export default Index;
