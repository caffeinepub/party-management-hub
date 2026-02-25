import { Mail } from 'lucide-react';

interface EmailLinkProps {
  email: string;
}

export default function EmailLink({ email }: EmailLinkProps) {
  return (
    <a
      href={`mailto:${email}`}
      className="text-sm text-primary hover:underline flex items-center gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      <Mail className="h-3 w-3" />
      {email}
    </a>
  );
}
