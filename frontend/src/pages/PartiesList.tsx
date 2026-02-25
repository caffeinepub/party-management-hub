import { useState, useMemo, Suspense } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetAllParties } from '../hooks/useQueries';
import { useDebounce } from '../hooks/useDebounce';
import GlobalSearch from '../components/dashboard/GlobalSearch';
import PartiesTable from '../components/dashboard/PartiesTable';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

function PartiesTableSkeleton() {
  return (
    <div className="rounded-lg border bg-card">
      <div className="p-6 space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    </div>
  );
}

export default function PartiesList() {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  
  const debouncedSearch = useDebounce(searchTerm, 300);
  const { data: parties = [], isLoading: partiesLoading } = useGetAllParties();

  // Memoize filtered parties to avoid recalculating on every render
  const filteredParties = useMemo(() => {
    const search = debouncedSearch.toLowerCase();
    return parties.filter((party) => 
      party.name.toLowerCase().includes(search) ||
      party.contactPerson.toLowerCase().includes(search) ||
      party.email.toLowerCase().includes(search) ||
      party.phone.toLowerCase().includes(search)
    );
  }, [parties, debouncedSearch]);

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate({ to: '/' })}
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">All Parties</h1>
          <p className="text-muted-foreground">Search and manage all your parties</p>
        </div>
      </div>

      <div className="flex justify-end">
        <GlobalSearch value={searchTerm} onChange={setSearchTerm} />
      </div>

      <Suspense fallback={<PartiesTableSkeleton />}>
        <PartiesTable parties={filteredParties} isLoading={partiesLoading} />
      </Suspense>
    </div>
  );
}
