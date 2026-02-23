import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AddVisitForm from '../components/visit/AddVisitForm';

export default function AddVisit() {
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto">
      <Button
        variant="ghost"
        onClick={() => navigate({ to: '/' })}
        className="mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Dashboard
      </Button>

      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Add Visit</h1>
        <p className="text-muted-foreground">Record a new party visit with payment details</p>
      </div>

      <AddVisitForm />
    </div>
  );
}
