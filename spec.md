# Habitual - Daily Habit Tracker

## Current State
New project, no existing application.

## Requested Changes (Diff)

### Add
- Daily habit checklist with default habits: Exercise, Study, Water (8 glasses), No Phone Before Sleep, Meditation
- Each habit has a checkbox to mark complete, with optional metadata (e.g. study hours, water count)
- Daily Goal field (text input)
- Reflection journal field (textarea)
- Streak tracking per habit and overall
- History calendar showing past days completion status
- Weekly progress stats
- Persistent storage per user (by principal)

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Backend: Store daily habit entries keyed by (principal, date). Each entry holds habit completions, goal text, and reflection text.
2. Backend: APIs to save/load today's entry, get history for calendar, get streak counts.
3. Frontend: Dashboard layout with habit cards (left), goals + reflection + calendar (right).
4. Frontend: Streak and weekly progress stats section.
5. Frontend: Calendar view showing colored indicators per day based on completion.
