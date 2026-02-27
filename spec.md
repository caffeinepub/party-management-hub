# Specification

## Summary
**Goal:** Fix the MapView page in Party Management Hub so that selecting a specific date correctly fetches and displays all visits recorded on that day.

**Planned changes:**
- Fix the MapView date filter so that selecting a single day sends a query with the full day range (00:00:00 to 23:59:59) to the backend
- Fix the "Today" quick-filter button in MapFilters to correctly set the date range to the current full day and trigger a map data refresh
- Fix the backend `getVisitsByDateRange` query in the Motoko actor to use inclusive boundary comparisons so all visits within a selected day are returned

**User-visible outcome:** Users can select a date on the map's date filter and see all visits recorded on that day displayed as markers, with correct statistics. The "Today" button also correctly shows today's visits.
