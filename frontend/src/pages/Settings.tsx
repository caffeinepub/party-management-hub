import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Trash2, Download, Upload } from 'lucide-react';
import { useCleanDuplicateParties, useExportData } from '../hooks/useQueries';
import { toast } from 'sonner';
import ExcelImportDialog from '../components/party/ExcelImportDialog';
import { exportToCSV } from '../utils/csvExport';

export default function Settings() {
  const [isImportOpen, setIsImportOpen] = useState(false);
  const cleanDuplicatesMutation = useCleanDuplicateParties();
  const exportDataMutation = useExportData();

  const handleCleanDuplicates = async () => {
    try {
      await cleanDuplicatesMutation.mutateAsync();
      toast.success('Duplicate parties cleaned successfully');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to clean duplicates');
    }
  };

  const handleExport = async () => {
    try {
      const data = await exportDataMutation.mutateAsync();
      
      // Generate timestamp for filename
      const now = new Date();
      const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, -5);
      
      // Update the filename in csvExport to include timestamp
      const escapeCSV = (value: string | number | boolean | null | undefined): string => {
        if (value === null || value === undefined) return '';
        const stringValue = String(value);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      };

      const partiesCSV = [
        ['ID', 'Name', 'Contact Person', 'Email', 'Phone', 'Address', 'Due Amount', 'Status', 'PAN', 'Created At'].join(','),
        ...data.parties.map(party =>
          [
            party.id.toString(),
            escapeCSV(party.name),
            escapeCSV(party.contactPerson),
            escapeCSV(party.email),
            escapeCSV(party.phone),
            escapeCSV(party.address),
            party.dueAmount.toFixed(2),
            party.status,
            escapeCSV(party.pan || ''),
            new Date(Number(party.createdAt) / 1_000_000).toISOString(),
          ].join(',')
        ),
      ].join('\n');

      const visitsCSV = [
        ['ID', 'Party ID', 'Visit Date', 'Payment Amount', 'Visit Type', 'Notes', 'Latitude', 'Longitude'].join(','),
        ...data.visits.map(visit =>
          [
            visit.id.toString(),
            visit.partyId.toString(),
            new Date(Number(visit.visitDate) / 1_000_000).toISOString(),
            visit.paymentAmount.toFixed(2),
            escapeCSV(visit.visitType),
            escapeCSV(visit.notes),
            visit.location?.latitude.toFixed(6) || '',
            visit.location?.longitude.toFixed(6) || '',
          ].join(',')
        ),
      ].join('\n');

      const combinedCSV = `PARTIES\n${partiesCSV}\n\nVISITS\n${visitsCSV}`;

      const blob = new Blob([combinedCSV], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `party-data-export-${timestamp}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Data exported successfully');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to export data');
    }
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Settings</h1>
        <p className="text-muted-foreground">Manage your data and application settings</p>
      </div>

      <div className="grid gap-6">
        {/* Data Import Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Import Data
            </CardTitle>
            <CardDescription>
              Import parties from Excel or CSV files
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setIsImportOpen(true)} className="min-h-[44px]">
              <Upload className="h-4 w-4 mr-2" />
              Import from Excel/CSV
            </Button>
          </CardContent>
        </Card>

        {/* Data Export Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Export Data
            </CardTitle>
            <CardDescription>
              Download all your data as CSV
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleExport}
              disabled={exportDataMutation.isPending}
              variant="outline"
              className="min-h-[44px]"
            >
              {exportDataMutation.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              <Download className="h-4 w-4 mr-2" />
              Export to CSV
            </Button>
          </CardContent>
        </Card>

        {/* Data Cleanup Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              Clean Duplicate Parties
            </CardTitle>
            <CardDescription>
              Remove duplicate party entries based on party name
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleCleanDuplicates}
              disabled={cleanDuplicatesMutation.isPending}
              variant="destructive"
              className="min-h-[44px]"
            >
              {cleanDuplicatesMutation.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Clean Duplicates
            </Button>
          </CardContent>
        </Card>
      </div>

      <ExcelImportDialog open={isImportOpen} onOpenChange={setIsImportOpen} />
    </div>
  );
}
