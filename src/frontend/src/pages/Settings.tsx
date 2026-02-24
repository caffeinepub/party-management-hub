import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Trash2, Download, Upload } from 'lucide-react';
import { useCleanDuplicateParties } from '../hooks/useQueries';
import { toast } from 'sonner';
import ExcelImportDialog from '../components/party/ExcelImportDialog';

export default function Settings() {
  const [isImportOpen, setIsImportOpen] = useState(false);
  const cleanDuplicatesMutation = useCleanDuplicateParties();

  const handleCleanDuplicates = async () => {
    try {
      await cleanDuplicatesMutation.mutateAsync();
      toast.success('Duplicate parties cleaned successfully');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to clean duplicates');
    }
  };

  const handleExport = () => {
    toast.error('Export functionality not available - backend method missing');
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
              variant="outline"
              className="min-h-[44px]"
            >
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
