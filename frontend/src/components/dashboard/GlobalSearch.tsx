import { useCallback, memo } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface GlobalSearchProps {
  value: string;
  onChange: (value: string) => void;
}

function GlobalSearch({ value, onChange }: GlobalSearchProps) {
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  }, [onChange]);

  return (
    <div className="relative w-full sm:w-80">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        type="search"
        placeholder="Search parties..."
        value={value}
        onChange={handleChange}
        className="pl-10"
        aria-label="Search parties by name, contact, email, or phone"
      />
    </div>
  );
}

export default memo(GlobalSearch);
