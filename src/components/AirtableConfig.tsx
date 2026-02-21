
import React, { useState, useEffect } from 'react';
import { validateAirtableConfig } from '../lib/airtable';

interface AirtableConfigProps {
  onConfigChange: (config: {
    apiKey: string;
    baseId: string;
    tableName: string;
  }) => void;
  isConfigValid: boolean;
}

const AirtableConfig: React.FC<AirtableConfigProps> = ({
  onConfigChange,
  isConfigValid
}) => {
  const [apiKey, setApiKey] = useState<string>('');
  const [baseId, setBaseId] = useState<string>('');
  const [tableName, setTableName] = useState<string>('');
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [configMessage, setConfigMessage] = useState<string>('');
  
  // Load saved config from localStorage on mount
  useEffect(() => {
    const savedConfig = localStorage.getItem('mm2_airtable_config');
    if (savedConfig) {
      try {
        const config = JSON.parse(savedConfig);
        setApiKey(config.apiKey || '');
        setBaseId(config.baseId || '');
        setTableName(config.tableName || '');
        
        // Validate and update parent component
        onConfigChange({
          apiKey: config.apiKey || '',
          baseId: config.baseId || '',
          tableName: config.tableName || ''
        });
      } catch (error) {
        console.error("Error loading saved Airtable config:", error);
      }
    }
  }, [onConfigChange]);
  
  const handleSaveConfig = async () => {
    setIsValidating(true);
    setConfigMessage('');
    
    const config = { apiKey, baseId, tableName };
    
    try {
      const isValid = await validateAirtableConfig(config);
      
      if (isValid) {
        // Save to localStorage
        localStorage.setItem('mm2_airtable_config', JSON.stringify(config));
        
        // Update parent component
        onConfigChange(config);
        
        setConfigMessage('Configuration validated and saved!');
        // Auto-collapse after successful validation
        setTimeout(() => setIsExpanded(false), 1500);
      } else {
        setConfigMessage('Invalid configuration. Please check your credentials.');
      }
    } catch (error) {
      setConfigMessage('Error validating configuration. Please try again.');
    } finally {
      setIsValidating(false);
    }
  };
  
  return (
    <div className="w-full glass-card rounded-xl overflow-hidden transition-all duration-300 mb-6">
      <div 
        className="flex justify-between items-center p-4 cursor-pointer hover:bg-mint-50/50"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${isConfigValid ? 'bg-mint-500' : 'bg-amber-500'}`}></div>
          <h3 className="font-medium text-slate-700">Airtable Configuration</h3>
        </div>
        <button className="text-slate-500">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className={`h-5 w-5 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>
      
      {isExpanded && (
        <div className="p-4 border-t border-slate-100 animate-slide-down">
          <div className="space-y-4">
            <div>
              <label htmlFor="apiKey" className="block text-sm font-medium text-slate-700 mb-1">
                Airtable API Key
              </label>
              <input
                id="apiKey"
                type="password"
                className="input-field w-full"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="pat************"
              />
            </div>
            
            <div>
              <label htmlFor="baseId" className="block text-sm font-medium text-slate-700 mb-1">
                Base ID
              </label>
              <input
                id="baseId"
                type="text"
                className="input-field w-full"
                value={baseId}
                onChange={(e) => setBaseId(e.target.value)}
                placeholder="app************"
              />
            </div>
            
            <div>
              <label htmlFor="tableName" className="block text-sm font-medium text-slate-700 mb-1">
                Table Name
              </label>
              <input
                id="tableName"
                type="text"
                className="input-field w-full"
                value={tableName}
                onChange={(e) => setTableName(e.target.value)}
                placeholder="Plate Numbers"
              />
            </div>
            
            <div className="pt-2">
              <button
                className="btn-primary w-full"
                onClick={handleSaveConfig}
                disabled={isValidating || !apiKey || !baseId || !tableName}
              >
                {isValidating ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Validating...
                  </span>
                ) : (
                  'Save & Validate'
                )}
              </button>
            </div>
            
            {configMessage && (
              <div className={`text-sm mt-2 text-center ${configMessage.includes('Error') || configMessage.includes('Invalid') ? 'text-red-500' : 'text-mint-600'}`}>
                {configMessage}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AirtableConfig;
