import { useState } from 'react';
import { useGetAllParties, useGetDashboardKPIs } from '../hooks/useQueries';
import { useDebounce } from '../hooks/useDebounce';
import KPICards from '../components/dashboard/KPICards';
import GlobalSearch from '../components/dashboard/GlobalSearch';
import ActionHub from '../components/dashboard/ActionHub';
import PartiesTable from '../components/dashboard/PartiesTable';
import UpcomingVisitsWidget from '../components/dashboard/UpcomingVisitsWidget';
import AddPartyDrawer from '../components/party/AddPartyDrawer';
import ExcelImportDialog from '../components/party/ExcelImportDialog';

export default function Dashboard() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddPartyOpen, setIsAddPartyOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 300);
  const { data: kpis, isLoading: kpisLoading } = useGetDashboardKPIs();
  const { data: parties = [], isLoading: partiesLoading } = useGetAllParties();

  const filteredParties = parties.filter((party) => {
    const search = debouncedSearch.toLowerCase();
    return (
      party.name.toLowerCase().includes(search) ||
      party.contactPerson.toLowerCase().includes(search) ||
      party.email.toLowerCase().includes(search) ||
      party.phone.toLowerCase().includes(search)
    );
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold tracking-tight mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Manage your parties and track visits</p>
      </div>

      <KPICards
        totalParties={Number(kpis?.activeParties || 0)}
        totalDueAmount={kpis?.totalDueAmount || 0}
        recentlyAdded={Number(kpis?.recentlyAddedParties || 0)}
        isLoading={kpisLoading}
      />

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <ActionHub
          onAddParty={() => setIsAddPartyOpen(true)}
          onImportExcel={() => setIsImportOpen(true)}
        />
        <GlobalSearch value={searchTerm} onChange={setSearchTerm} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <PartiesTable parties={filteredParties} isLoading={partiesLoading} />
        </div>
        <div>
          <UpcomingVisitsWidget />
        </div>
      </div>

      <AddPartyDrawer open={isAddPartyOpen} onOpenChange={setIsAddPartyOpen} />
      <ExcelImportDialog open={isImportOpen} onOpenChange={setIsImportOpen} />
    </div>
  );
}
