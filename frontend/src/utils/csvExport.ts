import type { Party, Visit } from '../backend';

export function exportToCSV(parties: Party[], visits: Visit[]) {
  const escapeCSV = (value: string | number | boolean | null | undefined): string => {
    if (value === null || value === undefined) return '';
    const stringValue = String(value);
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
  };

  const partiesCSV = [
    ['ID', 'Name', 'Contact Person', 'Email', 'Phone', 'Address', 'Due Amount', 'Status', 'PAN', 'Created At'].join(','),
    ...parties.map(party =>
      [
        party.id.toString(),
        escapeCSV(party.name),
        escapeCSV(party.contactPerson),
        escapeCSV(party.email),
        escapeCSV(party.phone),
        escapeCSV(party.address),
        party.dueAmount.toFixed(2),
        party.status,
        escapeCSV(party.pan || ''),
        new Date(Number(party.createdAt) / 1_000_000).toISOString(),
      ].join(',')
    ),
  ].join('\n');

  const visitsCSV = [
    ['ID', 'Party ID', 'Visit Date', 'Payment Amount', 'Visit Type', 'Notes', 'Latitude', 'Longitude'].join(','),
    ...visits.map(visit =>
      [
        visit.id.toString(),
        visit.partyId.toString(),
        new Date(Number(visit.visitDate) / 1_000_000).toISOString(),
        visit.paymentAmount.toFixed(2),
        escapeCSV(visit.visitType),
        escapeCSV(visit.notes),
        visit.location?.latitude.toFixed(6) || '',
        visit.location?.longitude.toFixed(6) || '',
      ].join(',')
    ),
  ].join('\n');

  const combinedCSV = `PARTIES\n${partiesCSV}\n\nVISITS\n${visitsCSV}`;

  const blob = new Blob([combinedCSV], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `party-data-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
