import { Phone } from 'lucide-react';

interface PhoneLinkProps {
  phone: string;
}

export default function PhoneLink({ phone }: PhoneLinkProps) {
  return (
    <a
      href={`tel:${phone}`}
      className="text-sm text-primary hover:underline flex items-center gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      <Phone className="h-3 w-3" />
      {phone}
    </a>
  );
}
