/* eslint-disable @typescript-eslint/no-explicit-any */

const AIRTABLE_TOKEN = import.meta.env.VITE_AIRTABLE_TOKEN as string;
const AIRTABLE_BASE_ID = import.meta.env.VITE_AIRTABLE_BASE_ID as string;
const AIRTABLE_TABLE_NAME = import.meta.env.VITE_AIRTABLE_TABLE_NAME as string;

const AIRTABLE_NUMBERS_TOKEN = import.meta.env
  .VITE_AIRTABLE_NUMBERS_TOKEN as string;
const AIRTABLE_NUMBERS_BASE_ID = import.meta.env
  .VITE_AIRTABLE_NUMBERS_BASE_ID as string;
interface PlateNumberResult {
  policyNumber: string;
  responseData: any;
}

interface AirtableRecord {
  id: string;
  fields: Record<string, any>;
  createdTime?: string;
}

export const validateAirtableConfig = async (config: {
  apiKey: string;
  baseId: string;
  tableName: string;
}): Promise<boolean> => {
  try {
    // Test the connection with simple query
    const response = await fetch(
      `https://api.airtable.com/v0/${config.baseId}/${config.tableName}?maxRecords=1`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          "Content-Type": "application/json",
        },
      },
    );

    return response.ok;
  } catch (error) {
    console.error("Error validating Airtable config:", error);
    return false;
  }
};

export const saveResultsToAirtable = async (
  results: PlateNumberResult[],
): Promise<boolean> => {
  try {
    console.log("Saving results to Airtable:", results.length, "records");

    // Convert results to Airtable records format
    const records = results.map((result, index) => {
      // 🔍 Log each result to see what we're working with
      console.log(`Record ${index}:`, result.responseData);

      // Check if required fields exist
      if (!result.responseData) {
        console.error(`Result ${index} has no responseData!`);
      }

      return {
        fields: {
          policy_number: result.responseData?.policy_number || "N/A",
          // is_active_policy: result.responseData?.is_active_policy,
          policy_status: result.responseData?.policy_status,
          expiry_date: result.responseData?.expiry_date,
          certificate_number: result.responseData?.certificate_number,
          insured_name: result.responseData?.insured_name,
          email_address: result.responseData?.email_address,
          mobile_number: result.responseData?.mobile_number,
          date_of_birth: result.responseData?.date_of_birth,
          gender: result.responseData?.gender,
          occupation: result.responseData?.occupation,
          state: result.responseData?.state,
          lga: result.responseData?.lga,
          address: result.responseData?.address,
          registration_number: result.responseData?.registration_number,
          engine_number: result.responseData?.engine_number,
          vehicle_make: result.responseData?.vehicle_make,
          vehicle_model: result.responseData?.vehicle_model,
          year_of_make: result.responseData?.year_of_make,
          vehicle_color: result.responseData?.vehicle_colour,
          first_name: result.responseData?.first_name,
          last_name: result.responseData?.last_name,
          state_id: result.responseData?.state_id,
          lga_id: result.responseData?.lga_id,
          vehicle_make_id: result.responseData?.vehicle_make_id,
          vehicle_model_id: result.responseData?.vehicle_model_id,
          vehicle_color_id: result.responseData?.vehicle_color_id,
        },
      };
    });

    console.log("Formatted records for Airtable:", records);

    const batchSize = 10;
    const batches = [];

    for (let i = 0; i < records.length; i += batchSize) {
      batches.push(records.slice(i, i + batchSize));
    }

    // Process each batch
    const responses = await Promise.all(
      batches.map(async (batch, batchIndex) => {
        console.log(
          `Sending batch ${batchIndex + 1}/${batches.length} to Airtable`,
        );

        const response1 = await fetch(
          `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_NAME}`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${AIRTABLE_TOKEN}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ records: batch }),
          },
        );

        if (!response1.ok) {
          const error1 = await response1.json();
          console.error("Airtable API error 1:", error1);
          console.error("Failed batch data:", batch); // 🔍 See what failed
          throw new Error(`Airtable API Error: ${JSON.stringify(error1)}`);
        }

        const successData = await response1.json();
        console.log(`Batch ${batchIndex + 1} saved successfully:`, successData);

        return true;
      }),
    );

    return true;
  } catch (error) {
    console.error("Error saving to Airtable:", error);
    throw error;
  }
};

export const fetchNumbersFromAirtable = async (
  maxRecords: number,
): Promise<AirtableRecord[]> => {
  try {
    // Filter to only get records with "new" status
    const formula = encodeURIComponent(
      "AND({status} = 'new', NOT({Phone No} = ''))",
    );

    const response = await fetch(
      `https://api.airtable.com/v0/${AIRTABLE_NUMBERS_BASE_ID}/numbers?maxRecords=${maxRecords}&filterByFormula=${formula}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${AIRTABLE_NUMBERS_TOKEN}`,
          "Content-Type": "application/json",
        },
      },
    );

    if (!response.ok) {
      const error = await response.json();
      console.error("Airtable fetch error:", error);
      throw new Error(`Failed to fetch numbers: ${JSON.stringify(error)}`);
    }

    const data = await response.json();
    return data.records || [];
  } catch (error) {
    console.error("Error fetching from Airtable:", error);
    throw error;
  }
};

export const markRecordsAsProcessing = async (
  recordIds: string[],
): Promise<boolean> => {
  try {
    // Prepare records for update
    const records = recordIds.map((id) => ({
      id,
      fields: {
        status: "processing",
      },
    }));

    // Process in batches of 10 as per Airtable's limit
    const batchSize = 10;
    const batches = [];

    for (let i = 0; i < records.length; i += batchSize) {
      batches.push(records.slice(i, i + batchSize));
    }

    // markRecordsAsProcessing is currently disabled (no-op)
    // To re-enable, implement using AIRTABLE_NUMBERS_TOKEN and AIRTABLE_NUMBERS_BASE_ID

    return true;
  } catch (error) {
    console.error("Error updating Airtable records:", error);
    throw error;
  }
};

export const saveNameAndNumbers = async (
  entries: { name: string; number: string }[],
): Promise<boolean> => {
  try {
    // Convert entries to Airtable format
    const records = entries.map((entry) => ({
      fields: {
        name: entry.name,
        number: entry.number,
      },
    }));

    // Process in batches of 10
    const batchSize = 10;
    const batches = [];

    for (let i = 0; i < records.length; i += batchSize) {
      batches.push(records.slice(i, i + batchSize));
    }

    // Process each batch
    await Promise.all(
      batches.map(async (batch) => {
        const response = await fetch(
          `https://api.airtable.com/v0/${AIRTABLE_NUMBERS_BASE_ID}/name&numbers`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${AIRTABLE_NUMBERS_TOKEN}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ records: batch }),
          },
        );

        if (!response.ok) {
          const error = await response.json();
          console.error("Airtable save error:", error);
          throw new Error(
            `Failed to save names and numbers: ${JSON.stringify(error)}`,
          );
        }
      }),
    );

    return true;
  } catch (error) {
    console.error("Error saving names and numbers to Airtable:", error);
    throw error;
  }
};
