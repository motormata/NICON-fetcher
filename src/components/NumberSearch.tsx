import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Copy } from "lucide-react";
import {
  fetchNumbersFromAirtable,
  markRecordsAsProcessing,
  saveNameAndNumbers,
} from "@/lib/airtable";
import {
  hashPhoneNumber,
  copyToClipboard,
  savePhoneNumbersToLocalStorage,
  getPhoneNumbersFromLocalStorage,
  savePhoneNameMapping,
  getPhoneNameMappings,
} from "@/utils/plateNumberUtils";

const NumberSearch: React.FC = () => {
  const { toast } = useToast();
  const [recordCount, setRecordCount] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [phoneNumbers, setPhoneNumbers] = useState<
    { id: string; phoneNumber: string }[]
  >([]);
  const [nameInputs, setNameInputs] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Load phone numbers from localStorage on component mount
  useEffect(() => {
    const savedNumbers = getPhoneNumbersFromLocalStorage();
    if (savedNumbers.length > 0) {
      setPhoneNumbers(savedNumbers);

      // Load any previously saved name mappings
      const nameMappings = getPhoneNameMappings();
      setNameInputs(nameMappings);
    }
  }, []);

  const handleSearch = async () => {
    if (!recordCount.trim() || isNaN(Number(recordCount))) {
      toast({
        title: "Error",
        description: "Please enter a valid number of records to fetch",
        variant: "destructive",
      });
      return;
    }

    setIsSearching(true);

    try {
      const count = parseInt(recordCount, 10);
      const records = await fetchNumbersFromAirtable(count);

      if (records.length === 0) {
        toast({
          title: "No Results",
          description: "No new phone numbers found",
        });
        setIsSearching(false);
        return;
      }

      // Extract phone numbers
      const extractedData = records.map((record) => ({
        id: record.id,
        phoneNumber: record.fields["Phone No"] || "",
      }));

      setPhoneNumbers(extractedData);

      // Mark the fetched records as "Processing"
      const recordIds = records.map((record) => record.id);
      await markRecordsAsProcessing(recordIds);

      // Save to localStorage
      savePhoneNumbersToLocalStorage(extractedData);

      toast({
        title: "Success",
        description: `Fetched ${records.length} phone number(s) and marked as processing`,
      });
    } catch (error) {
      console.error("Search error:", error);
      toast({
        title: "Search Error",
        description:
          error instanceof Error
            ? error.message
            : "An error occurred while fetching records",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleCopyNumber = async (phoneNumber: string) => {
    const success = await copyToClipboard(phoneNumber);
    if (success) {
      toast({
        title: "Copied",
        description: "Phone number copied to clipboard",
      });
    } else {
      toast({
        title: "Copy Failed",
        description: "Failed to copy phone number",
        variant: "destructive",
      });
    }
  };

  const handleNameChange = (id: string, name: string) => {
    setNameInputs((prev) => ({ ...prev, [id]: name }));
    savePhoneNameMapping(id, name);
  };

  const handleSaveEntries = async () => {
    const entriesToSave = phoneNumbers
      .filter((item) => nameInputs[item.id]?.trim())
      .map((item) => ({
        name: nameInputs[item.id],
        number: item.phoneNumber,
      }));

    if (
      entriesToSave.length === 0 ||
      entriesToSave.length !== phoneNumbers.length
    ) {
      toast({
        title: "Nothing to save",
        description: "Please enter all names",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);

    try {
      await saveNameAndNumbers(entriesToSave);
      localStorage.removeItem("mm2_phone_numbers");
      localStorage.removeItem("mm2_name_mappings");
      window.location.reload();
      toast({
        title: "Saved Successfully",
        description: `Saved ${entriesToSave.length} entries to Airtable`,
      });
    } catch (error) {
      console.error("Save error:", error);
      toast({
        title: "Save Error",
        description:
          error instanceof Error
            ? error.message
            : "An error occurred while saving entries",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="glass-card rounded-xl p-6">
      <h2 className="card-header">Fetch Phone Numbers</h2>
      <p className="card-subtitle">
        Enter how many records you want to retrieve
      </p>

      <div className="mt-6 flex gap-4">
        <Input
          placeholder="Enter number of records to fetch"
          value={recordCount}
          onChange={(e) => setRecordCount(e.target.value)}
          disabled={isSearching}
          className="flex-1"
          type="number"
          min="1"
        />
        {phoneNumbers.length === 0 && (
          <Button
            onClick={handleSearch}
            disabled={isSearching || !recordCount.trim()}
          >
            {isSearching ? "Fetching..." : "Fetch Records"}
          </Button>
        )}
      </div>

      {phoneNumbers.length > 0 && (
        <div className="mt-8 animate-fade-in">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-slate-700">
              Fetched {phoneNumbers.length} Numbers
            </h3>
            <Button
              onClick={handleSaveEntries}
              disabled={isSaving}
              size="sm"
              variant="outline"
              className="flex items-center gap-2"
            >
              {/* <Save size={16} /> */}
              {isSaving ? "Saving..." : "Save Entries"}
            </Button>
          </div>

          <div className="space-y-4">
            {phoneNumbers.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 bg-white/50 p-4 rounded-lg"
              >
                <span className="font-medium">
                  {hashPhoneNumber(item.phoneNumber)}
                </span>
                <button
                  onClick={() => handleCopyNumber(item.phoneNumber)}
                  className="text-slate-500 hover:text-slate-700"
                  title="Copy full number"
                >
                  <Copy size={16} />
                </button>
                <div className="ml-auto flex-1 max-w-xs">
                  <Input
                    placeholder="Enter name"
                    value={nameInputs[item.id] || ""}
                    onChange={(e) => handleNameChange(item.id, e.target.value)}
                    className="w-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NumberSearch;
