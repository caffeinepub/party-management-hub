# Specification

## Summary
**Goal:** Fix the Visit History tab on the Party Profile page so that existing visit records are correctly fetched and displayed instead of always showing "No visits recorded."

**Planned changes:**
- Fix the date-range query in `PartyTabs.tsx` to use a broad historical range instead of a narrow window (e.g., only today), so past visits are included in results
- Fix the party ID filtering logic in the frontend to correctly match visits belonging to the selected party
- Verify and fix the backend `getVisitsByDateRange` (or equivalent) query to return correct results when called with a valid party ID and a date range spanning existing records
- Ensure backend indexes for visit lookups by party ID are consistent with stored data

**User-visible outcome:** When opening the History tab on a Party Profile that has recorded visits, those visits are displayed with their details (date, visit type, payment, notes). Parties with no visits still show the empty state message.
