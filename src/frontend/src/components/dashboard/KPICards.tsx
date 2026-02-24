import { useState, useCallback, memo } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Banknote, Calendar } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useGetDashboardKPIs } from '../../hooks/useQueries';
import AddPartyDrawer from '../party/AddPartyDrawer';
import TodaysVisitsDialog from './TodaysVisitsDialog';

function KPICards() {
  const { data: kpis, isLoading } = useGetDashboardKPIs();
  const [isAddPartyOpen, setIsAddPartyOpen] = useState(false);
  const [isVisitsDialogOpen, setIsVisitsDialogOpen] = useState(false);
  const navigate = useNavigate();

  const formatCurrency = useCallback((amount: number) => {
    return `RS ${new Intl.NumberFormat('en-IN').format(amount)}`;
  }, []);

  const handleAddPartyClick = useCallback(() => {
    setIsAddPartyOpen(true);
  }, []);

  const handleVisitsClick = useCallback(() => {
    setIsVisitsDialogOpen(true);
  }, []);

  const handleAddVisitClick = useCallback(() => {
    navigate({ to: '/add-visit' });
  }, [navigate]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-10 rounded-full" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const totalParties = Number(kpis?.activeParties || 0);
  const totalDueAmount = kpis?.totalDueAmount || 0;
  const todaysVisits = Number(kpis?.todaysTotalVisits || 0);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        {/* Total Parties Card with Add Party Button */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Parties
            </CardTitle>
            <div className="p-2 rounded-full bg-chart-1/10">
              <Users className="h-5 w-5 text-chart-1" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link to="/parties">
              <div className="text-2xl md:text-3xl font-bold hover:text-chart-1 transition-colors cursor-pointer">
                {totalParties}
              </div>
            </Link>
            <Button
              onClick={handleAddPartyClick}
              size="sm"
              className="w-full bg-green-600 hover:bg-green-700 text-white"
            >
              Add Party
            </Button>
          </CardContent>
        </Card>

        {/* Total Due Amount Card */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Due Amount
            </CardTitle>
            <div className="p-2 rounded-full bg-chart-2/10">
              <Banknote className="h-5 w-5 text-chart-2" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl md:text-3xl font-bold">{formatCurrency(totalDueAmount)}</div>
          </CardContent>
        </Card>

        {/* Today's Total Visits Card with Add Visit Button */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Today's Total Visits
            </CardTitle>
            <div className="p-2 rounded-full bg-chart-3/10">
              <Calendar className="h-5 w-5 text-chart-3" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div
              className="text-2xl md:text-3xl font-bold hover:text-chart-3 transition-colors cursor-pointer"
              onClick={handleVisitsClick}
            >
              {todaysVisits}
            </div>
            <Button
              onClick={handleAddVisitClick}
              size="sm"
              className="w-full bg-red-600 hover:bg-red-700 text-white"
            >
              Add Visit
            </Button>
          </CardContent>
        </Card>
      </div>

      <AddPartyDrawer open={isAddPartyOpen} onOpenChange={setIsAddPartyOpen} />
      <TodaysVisitsDialog open={isVisitsDialogOpen} onOpenChange={setIsVisitsDialogOpen} />
    </>
  );
}

export default memo(KPICards);
