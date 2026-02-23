import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Edit, Trash2 } from 'lucide-react';

interface PartyFooterProps {
  dueAmount: number;
  onEdit: () => void;
  onDelete: () => void;
}

export default function PartyFooter({ dueAmount, onEdit, onDelete }: PartyFooterProps) {
  const canDelete = dueAmount === 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 border-t bg-card shadow-lg z-10">
      <div className="container mx-auto px-4 py-4 max-w-7xl">
        <div className="flex gap-3 justify-end">
          <Button onClick={onEdit} variant="outline">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <Button
                    onClick={onDelete}
                    variant="destructive"
                    disabled={!canDelete}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </span>
              </TooltipTrigger>
              {!canDelete && (
                <TooltipContent>
                  <p>Cannot delete party with outstanding balance</p>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </div>
  );
}
