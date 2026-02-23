import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign } from 'lucide-react';

interface MoneyCardProps {
  amount: number;
}

export default function MoneyCard({ amount }: MoneyCardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  return (
    <Card className="border-2 shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <DollarSign className="h-4 w-4" />
          Total Due Amount
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold tracking-tight">{formatCurrency(amount)}</div>
        {amount > 0 && (
          <p className="text-sm text-muted-foreground mt-2">Outstanding balance</p>
        )}
      </CardContent>
    </Card>
  );
}
