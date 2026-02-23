import { Badge } from '@/components/ui/badge';
import { User } from 'lucide-react';
import type { PartyStatus } from '../../backend';

interface PartyHeaderProps {
  name: string;
  contactPerson: string;
  status: PartyStatus;
}

export default function PartyHeader({ name, contactPerson, status }: PartyHeaderProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">{name}</h1>
          <div className="flex items-center gap-2 text-muted-foreground">
            <User className="h-4 w-4" />
            <span>{contactPerson}</span>
          </div>
        </div>
        <Badge variant={status === 'Active' ? 'default' : 'secondary'} className="text-sm px-3 py-1">
          {status}
        </Badge>
      </div>
    </div>
  );
}
