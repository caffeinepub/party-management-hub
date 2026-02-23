import { Plus, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ActionHubProps {
  onAddParty: () => void;
  onImportExcel: () => void;
}

export default function ActionHub({ onAddParty, onImportExcel }: ActionHubProps) {
  return (
    <div className="flex gap-3">
      <Button onClick={onAddParty} size="default">
        <Plus className="h-4 w-4 mr-2" />
        Add New Party
      </Button>
      <Button onClick={onImportExcel} variant="ghost" size="default">
        <FileSpreadsheet className="h-4 w-4 mr-2" />
        Excel Import
      </Button>
    </div>
  );
}
