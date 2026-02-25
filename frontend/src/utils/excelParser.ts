interface ParsedPartyRow {
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  dueAmount: number;
  status: string;
  pan?: string;
}

export async function parseFile(file: File): Promise<ParsedPartyRow[]> {
  const fileExtension = file.name.split('.').pop()?.toLowerCase();

  if (fileExtension === 'csv') {
    return parseCSV(file);
  } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
    return parseXLSX(file);
  } else {
    throw new Error('Unsupported file format. Please upload a .csv or .xlsx file.');
  }
}

async function parseCSV(file: File): Promise<ParsedPartyRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.trim().split('\n');

        if (lines.length < 2) {
          reject(new Error('CSV file is empty or has no data rows'));
          return;
        }

        // Parse header row
        const headers = parseCSVLine(lines[0]);
        const headerMap = createHeaderMap(headers);

        // Parse data rows
        const rows: ParsedPartyRow[] = [];
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue; // Skip empty lines

          const values = parseCSVLine(line);
          const row = mapRowToParty(values, headerMap);
          if (row) {
            rows.push(row);
          }
        }

        resolve(rows);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

async function parseXLSX(file: File): Promise<ParsedPartyRow[]> {
  return new Promise((resolve, reject) => {
    // Dynamically load XLSX library
    const script = document.createElement('script');
    script.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
    script.onload = () => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          // @ts-ignore - XLSX is loaded from CDN
          const workbook = XLSX.read(data, { type: 'array' });

          // Get first sheet
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];

          // Convert to JSON
          // @ts-ignore
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

          if (jsonData.length < 2) {
            reject(new Error('Excel file is empty or has no data rows'));
            return;
          }

          // Parse header row
          const headers = jsonData[0] as string[];
          const headerMap = createHeaderMap(headers);

          // Parse data rows
          const rows: ParsedPartyRow[] = [];
          for (let i = 1; i < jsonData.length; i++) {
            const values = jsonData[i] as any[];
            if (!values || values.every(v => v === null || v === undefined || v === '')) {
              continue; // Skip empty rows
            }

            const row = mapRowToParty(values, headerMap);
            if (row) {
              rows.push(row);
            }
          }

          resolve(rows);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsArrayBuffer(file);
    };

    script.onerror = () => reject(new Error('Failed to load XLSX library'));
    document.head.appendChild(script);
  });
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        current += '"';
        i++; // Skip next quote
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      // End of field
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  // Add last field
  result.push(current.trim());

  return result;
}

function createHeaderMap(headers: string[]): Map<string, number> {
  const map = new Map<string, number>();

  headers.forEach((header, index) => {
    const normalized = header.trim().toLowerCase();
    map.set(normalized, index);
  });

  return map;
}

function mapRowToParty(values: any[], headerMap: Map<string, number>): ParsedPartyRow | null {
  const getValue = (key: string): string => {
    const index = headerMap.get(key.toLowerCase());
    if (index === undefined) return '';
    const value = values[index];
    return value !== null && value !== undefined ? String(value).trim() : '';
  };

  const name = getValue('name');
  const contactPerson = getValue('contact person') || getValue('contactperson');
  const email = getValue('email');
  const phone = getValue('phone');
  const address = getValue('address');
  const dueAmountStr = getValue('due amount') || getValue('dueamount') || '0';
  const status = getValue('status') || 'Active';
  const pan = getValue('pan');

  // Skip completely empty rows
  if (!name && !contactPerson && !email && !phone) {
    return null;
  }

  // Parse due amount
  let dueAmount = 0;
  if (dueAmountStr) {
    const parsed = parseFloat(dueAmountStr.replace(/[^0-9.-]/g, ''));
    dueAmount = isNaN(parsed) ? 0 : parsed;
  }

  return {
    name,
    contactPerson,
    email,
    phone,
    address,
    dueAmount,
    status,
    pan: pan || undefined,
  };
}
