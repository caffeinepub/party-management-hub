export function validateExcelData(row: any): string[] {
  const errors: string[] = [];

  if (!row.Name || typeof row.Name !== 'string' || row.Name.trim() === '') {
    errors.push('Name is required');
  }

  if (!row['Contact Person'] || typeof row['Contact Person'] !== 'string' || row['Contact Person'].trim() === '') {
    errors.push('Contact Person is required');
  }

  if (!row.Email || typeof row.Email !== 'string' || row.Email.trim() === '') {
    errors.push('Email is required');
  } else {
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    if (!emailRegex.test(row.Email)) {
      errors.push('Invalid Email');
    }
  }

  if (!row.Phone || typeof row.Phone !== 'string' || row.Phone.trim() === '') {
    errors.push('Phone is required');
  }

  if (row['Due Amount'] !== undefined && row['Due Amount'] !== null) {
    const amount = parseFloat(row['Due Amount']);
    if (isNaN(amount) || amount < 0) {
      errors.push('Invalid Due Amount');
    }
  }

  if (row.Status && row.Status !== 'Active' && row.Status !== 'Inactive') {
    errors.push('Status must be Active or Inactive');
  }

  return errors;
}
