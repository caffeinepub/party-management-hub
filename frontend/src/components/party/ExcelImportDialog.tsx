import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, Upload, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { parseFile } from '@/utils/excelParser';
import { validateExcelData } from '@/utils/excelValidation';
import { useCreateParty } from '@/hooks/useQueries';
import { PartyStatus } from '@/backend';
import { useQueryClient } from '@tanstack/react-query';

interface ExcelImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ParsedRow {
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  dueAmount: number;
  status: string;
  pan?: string;
}

interface ValidationResult {
  row: ParsedRow;
  errors: string[];
  isValid: boolean;
}

export default function ExcelImportDialog({ open, onOpenChange }: ExcelImportDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ValidationResult[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState({ current: 0, total: 0 });

  const createParty = useCreateParty();
  const queryClient = useQueryClient();

  const handleDownloadTemplate = () => {
    const csvContent = 'Name,Contact Person,Email,Phone,Address,Due Amount,Status,PAN\nExample Corp,John Doe,john@example.com,+1-555-0100,"123 Main St, City, State 12345",0,Active,ABCDE1234F\n';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'party_import_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('CSV template downloaded successfully');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const fileExtension = selectedFile.name.split('.').pop()?.toLowerCase();
    if (!['csv', 'xlsx', 'xls'].includes(fileExtension || '')) {
      toast.error('Please upload a .csv or .xlsx file');
      return;
    }

    setFile(selectedFile);
    setIsUploading(true);
    setParsedData([]);

    try {
      const rows = await parseFile(selectedFile);

      // Validate each row
      const validatedRows: ValidationResult[] = rows.map((row) => {
        const errors = validateExcelData({
          Name: row.name,
          'Contact Person': row.contactPerson,
          Email: row.email,
          Phone: row.phone,
          Address: row.address,
          'Due Amount': row.dueAmount,
          Status: row.status,
          PAN: row.pan,
        });

        return {
          row,
          errors,
          isValid: errors.length === 0,
        };
      });

      setParsedData(validatedRows);

      const validCount = validatedRows.filter((r) => r.isValid).length;
      const invalidCount = validatedRows.length - validCount;

      if (invalidCount > 0) {
        toast.warning(`File parsed: ${validCount} valid, ${invalidCount} invalid rows`);
      } else {
        toast.success(`File parsed successfully: ${validCount} rows ready to import`);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to parse file');
      setFile(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleImport = async () => {
    const validRows = parsedData.filter((r) => r.isValid);
    if (validRows.length === 0) {
      toast.error('No valid rows to import');
      return;
    }

    setIsImporting(true);
    setImportProgress({ current: 0, total: validRows.length });

    let successCount = 0;
    let failCount = 0;
    const errors: string[] = [];

    for (let i = 0; i < validRows.length; i++) {
      const { row } = validRows[i];

      try {
        await createParty.mutateAsync({
          name: row.name,
          contactPerson: row.contactPerson,
          email: row.email,
          phone: row.phone,
          address: row.address,
          dueAmount: row.dueAmount,
          status: row.status === 'Inactive' ? PartyStatus.Inactive : PartyStatus.Active,
          pan: row.pan,
        });
        successCount++;
      } catch (error) {
        failCount++;
        errors.push(`Row ${i + 1} (${row.name}): ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      setImportProgress({ current: i + 1, total: validRows.length });
    }

    setIsImporting(false);

    if (failCount === 0) {
      toast.success(`Successfully imported ${successCount} parties`);
      queryClient.invalidateQueries({ queryKey: ['parties'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardKPIs'] });
      onOpenChange(false);
      resetDialog();
    } else {
      toast.error(`Import completed with errors: ${successCount} succeeded, ${failCount} failed`);
      console.error('Import errors:', errors);
    }
  };

  const resetDialog = () => {
    setFile(null);
    setParsedData([]);
    setImportProgress({ current: 0, total: 0 });
  };

  const handleClose = () => {
    if (!isImporting) {
      onOpenChange(false);
      resetDialog();
    }
  };

  const allRowsValid = parsedData.length > 0 && parsedData.every((r) => r.isValid);
  const hasInvalidRows = parsedData.some((r) => !r.isValid);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Import Parties from File</DialogTitle>
          <DialogDescription>
            Upload a CSV or Excel file to import multiple parties at once
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-6 py-4">
          {/* File Upload Section */}
          {!parsedData.length && (
            <div className="space-y-4">
              <div className="rounded-lg border-2 border-dashed p-8 text-center">
                <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Upload File</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Select a CSV or Excel (.xlsx) file to import party data
                </p>
                <div className="flex gap-2 justify-center">
                  <Button asChild variant="outline">
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept=".csv,.xlsx,.xls"
                        onChange={handleFileChange}
                        className="hidden"
                        disabled={isUploading}
                      />
                      {isUploading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Parsing...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Choose File
                        </>
                      )}
                    </label>
                  </Button>
                  <Button onClick={handleDownloadTemplate} variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Download Template
                  </Button>
                </div>
              </div>

              <div className="text-xs text-muted-foreground space-y-1 bg-muted/50 p-4 rounded-lg">
                <p className="font-semibold">Template Format:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li><strong>Name</strong> (required)</li>
                  <li><strong>Contact Person</strong> (required)</li>
                  <li><strong>Email</strong> (required, must be valid email format)</li>
                  <li><strong>Phone</strong> (required)</li>
                  <li><strong>Address</strong> (optional)</li>
                  <li><strong>Due Amount</strong> (number, default: 0)</li>
                  <li><strong>Status</strong> (Active or Inactive, default: Active)</li>
                  <li><strong>PAN</strong> (optional)</li>
                </ul>
              </div>
            </div>
          )}

          {/* Preview Table */}
          {parsedData.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Preview & Validation</h3>
                  <p className="text-sm text-muted-foreground">
                    {parsedData.filter((r) => r.isValid).length} valid, {parsedData.filter((r) => !r.isValid).length} invalid rows
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={resetDialog}>
                  Upload Different File
                </Button>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted sticky top-0">
                      <tr>
                        <th className="px-3 py-2 text-left font-medium">Status</th>
                        <th className="px-3 py-2 text-left font-medium">Name</th>
                        <th className="px-3 py-2 text-left font-medium">Contact Person</th>
                        <th className="px-3 py-2 text-left font-medium">Email</th>
                        <th className="px-3 py-2 text-left font-medium">Phone</th>
                        <th className="px-3 py-2 text-left font-medium">Address</th>
                        <th className="px-3 py-2 text-left font-medium">Due Amount</th>
                        <th className="px-3 py-2 text-left font-medium">Status</th>
                        <th className="px-3 py-2 text-left font-medium">PAN</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parsedData.map((item, index) => (
                        <tr
                          key={index}
                          className={`border-t ${!item.isValid ? 'bg-destructive/10 border-destructive/30' : ''}`}
                        >
                          <td className="px-3 py-2">
                            {item.isValid ? (
                              <CheckCircle2 className="h-4 w-4 text-success" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-destructive" />
                            )}
                          </td>
                          <td className="px-3 py-2">
                            <div>{item.row.name || <span className="text-muted-foreground italic">empty</span>}</div>
                            {item.errors.includes('Name is required') && (
                              <div className="text-xs text-destructive">Name is required</div>
                            )}
                          </td>
                          <td className="px-3 py-2">
                            <div>{item.row.contactPerson || <span className="text-muted-foreground italic">empty</span>}</div>
                            {item.errors.includes('Contact Person is required') && (
                              <div className="text-xs text-destructive">Contact Person is required</div>
                            )}
                          </td>
                          <td className="px-3 py-2">
                            <div>{item.row.email || <span className="text-muted-foreground italic">empty</span>}</div>
                            {item.errors.includes('Email is required') && (
                              <div className="text-xs text-destructive">Email is required</div>
                            )}
                            {item.errors.includes('Invalid Email') && (
                              <div className="text-xs text-destructive">Invalid email format</div>
                            )}
                          </td>
                          <td className="px-3 py-2">
                            <div>{item.row.phone || <span className="text-muted-foreground italic">empty</span>}</div>
                            {item.errors.includes('Phone is required') && (
                              <div className="text-xs text-destructive">Phone is required</div>
                            )}
                          </td>
                          <td className="px-3 py-2">{item.row.address || '-'}</td>
                          <td className="px-3 py-2">
                            <div>{item.row.dueAmount.toFixed(2)}</div>
                            {item.errors.includes('Invalid Due Amount') && (
                              <div className="text-xs text-destructive">Invalid due amount</div>
                            )}
                          </td>
                          <td className="px-3 py-2">
                            <div>{item.row.status}</div>
                            {item.errors.includes('Status must be Active or Inactive') && (
                              <div className="text-xs text-destructive">Status must be Active or Inactive</div>
                            )}
                          </td>
                          <td className="px-3 py-2">{item.row.pan || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {hasInvalidRows && (
                <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-semibold text-destructive">Validation Errors Found</p>
                      <p className="text-muted-foreground mt-1">
                        Some rows contain validation errors. Only valid rows will be imported. Please fix the errors in your file and re-upload, or proceed to import only the valid rows.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Import Progress */}
          {isImporting && (
            <div className="bg-muted/50 border rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Importing parties...</p>
                  <p className="text-xs text-muted-foreground">
                    {importProgress.current} of {importProgress.total} completed
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {parsedData.length > 0 && (
          <div className="border-t pt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={handleClose} disabled={isImporting}>
              Cancel
            </Button>
            <Button
              onClick={handleImport}
              disabled={!allRowsValid && !hasInvalidRows || isImporting || parsedData.filter((r) => r.isValid).length === 0}
            >
              {isImporting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  Import {parsedData.filter((r) => r.isValid).length} {parsedData.filter((r) => r.isValid).length === 1 ? 'Party' : 'Parties'}
                </>
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
