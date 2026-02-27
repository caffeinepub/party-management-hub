import { useState, useEffect, useCallback, memo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X, Calendar } from 'lucide-react';
import DateRangePicker from '../common/DateRangePicker';
import type { DateRange } from 'react-day-picker';

interface MapFiltersProps {
  visitTypes: string[];
  selectedVisitTypes: string[];
  onVisitTypesChange: (types: string[]) => void;
  dateRange?: DateRange;
  onDateRangeChange: (range: DateRange | undefined) => void;
  highlightedDates?: Date[];
  isTodayFilter: boolean;
  onTodayFilterChange: (isToday: boolean) => void;
}

const VISIT_TYPES = [
  'By Phone',
  'In Shop',
];

function MapFilters({
  visitTypes,
  selectedVisitTypes,
  onVisitTypesChange,
  dateRange,
  onDateRangeChange,
  highlightedDates = [],
  isTodayFilter,
  onTodayFilterChange,
}: MapFiltersProps) {
  const [isReady, setIsReady] = useState(false);

  // Defer filter UI rendering
  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), 50);
    return () => clearTimeout(timer);
  }, []);

  const toggleVisitType = useCallback((type: string) => {
    if (selectedVisitTypes.includes(type)) {
      onVisitTypesChange(selectedVisitTypes.filter((t) => t !== type));
    } else {
      onVisitTypesChange([...selectedVisitTypes, type]);
    }
  }, [selectedVisitTypes, onVisitTypesChange]);

  const clearAllFilters = useCallback(() => {
    onVisitTypesChange([]);
    onDateRangeChange(undefined);
    onTodayFilterChange(false);
  }, [onVisitTypesChange, onDateRangeChange, onTodayFilterChange]);

  const handleTodayClick = useCallback(() => {
    if (isTodayFilter) {
      // Toggle off today filter
      onTodayFilterChange(false);
    } else {
      // Set today filter: full day range from 00:00:00 to 23:59:59
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      onTodayFilterChange(true);
      // Clear any existing date range when switching to today
      onDateRangeChange(undefined);
    }
  }, [isTodayFilter, onTodayFilterChange, onDateRangeChange]);

  const hasActiveFilters = selectedVisitTypes.length > 0 || dateRange?.from || isTodayFilter;

  if (!isReady) {
    return <div className="h-32 animate-pulse bg-muted rounded-lg" />;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          variant={isTodayFilter ? 'default' : 'outline'}
          size="default"
          onClick={handleTodayClick}
          className="min-h-[44px] sm:w-auto"
        >
          <Calendar className="h-4 w-4 mr-2" />
          Today
        </Button>
        
        <div className="flex-1">
          <DateRangePicker
            value={dateRange}
            onChange={(range) => {
              onDateRangeChange(range);
              // When user picks any date, disable the today filter
              if (range?.from) {
                onTodayFilterChange(false);
              }
            }}
            placeholder="Filter by date range"
            highlightedDates={highlightedDates}
            disabled={isTodayFilter}
          />
        </div>
        
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="min-h-[44px] sm:w-auto"
          >
            <X className="h-4 w-4 mr-2" />
            Clear all filters
          </Button>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Visit Types</label>
        <div className="flex flex-wrap gap-2">
          {VISIT_TYPES.map((type) => (
            <Badge
              key={type}
              variant={selectedVisitTypes.includes(type) ? 'default' : 'outline'}
              className="cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => toggleVisitType(type)}
            >
              {type}
              {selectedVisitTypes.includes(type) && (
                <X className="h-3 w-3 ml-1" />
              )}
            </Badge>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <div className="text-sm text-muted-foreground">
          Active filters: 
          {isTodayFilter && ' today'}
          {isTodayFilter && selectedVisitTypes.length > 0 && ', '}
          {selectedVisitTypes.length > 0 && `${selectedVisitTypes.length} visit type(s)`}
          {selectedVisitTypes.length > 0 && dateRange?.from && ', '}
          {dateRange?.from && 'date range'}
        </div>
      )}
    </div>
  );
}

export default memo(MapFilters);
