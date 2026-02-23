# Specification

## Summary
**Goal:** Implement functional bulk import feature with file upload, data parsing, validation preview, and batch save to backend.

**Planned changes:**
- Replace ExcelImportDialog placeholder with multi-step import workflow: file upload dropzone → file parsing → preview table with validation → confirm and save
- Add file parsing logic for .xlsx and .csv formats to extract party data (Name, Contact Person, Email, Phone, Address, Due Amount, Status, PAN)
- Display preview table showing all parsed rows with inline validation error highlighting using existing validation rules from excelValidation.ts
- Visually distinguish rows with validation errors (red border/background) and show specific error messages next to invalid fields
- Enable Confirm button only when all rows pass validation
- Implement batch import by triggering sequential createParty mutations for each valid row
- Show loading indicator during import process and display success/error toast messages
- Refresh parties table after successful import and close dialog automatically

**User-visible outcome:** Users can upload .xlsx or .csv files containing multiple party records, preview the parsed data with validation feedback, and bulk import all valid records into the system with a single confirmation action.
