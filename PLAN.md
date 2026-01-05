# Timely - Time Tracking App Implementation Plan

## Overview
A time-tracking application with a clean, minimal design inspired by plasticlist.org (white/gray/yellow/orange color scheme, pixelated font for UI elements, clean sans-serif for text).

## Current State Analysis

### What's Already Done
- Database migrations exist for projects and activities
- Models set up with associations (Project, Activity)
- Routes configured for resources
- Empty controllers exist (ActivitiesController, ProjectsController, HomeController)
- Basic home page view with title and start/stop buttons
- Daisy UI and Tailwind CSS installed and configured
- Stimulus framework set up

### Critical Issues Requiring Fixes

#### 1. Database Schema Conflict
**Issue**: Activities migration has `null: false` on project_id (db/schema.rb:18), but the Activity model specifies `optional: true` (app/models/activity.rb:2)

**Resolution**: Remove `null: false` constraint from project_id to allow activities without projects

#### 2. Missing Color Field
**Issue**: Projects table lacks the `color` field for hex codes

**Resolution**: Add color field to projects table via migration

#### 3. No Views
**Issue**: Both projects and activities controllers have no view files

**Resolution**: Create all necessary views for projects and activities

#### 4. Empty Controllers
**Issue**: No actions defined in any controllers

**Resolution**: Implement all required controller actions

#### 5. Incomplete Home Page
**Issue**: Current home/index.html.erb has basic buttons but no form or proper layout

**Resolution**: Implement the home page with form and timer functionality

---

## Phase 1: Database & Model Fixes

### 1.1 Fix Project Schema
- Generate migration: `bin/rails generate migration AddColorToProjects color:string`
- Run migration: `bin/rails db:migrate`

### 1.2 Fix Activity Schema
- Generate migration: `bin/rails generate migration MakeProjectIdOptionalInActivities`
- Run migration: `bin/rails db:migrate`

### 1.3 Update Models

**app/models/project.rb**
```ruby
class Project < ApplicationRecord
  has_many :activities, dependent: :nullify
  validates :name, presence: true
  validates :color, presence: true, format: { with: /\A#[0-9A-Fa-f]{6}\z/ }
end
```

**app/models/activity.rb**
```ruby
class Activity < ApplicationRecord
  belongs_to :project, optional: true
  validates :name, presence: true
  validates :start_time, presence: true

  def duration
    return 0 unless end_time && start_time
    (end_time - start_time).to_i
  end
end
```

---

## Phase 2: Backend Implementation

### 2.1 ActivitiesController

**Generate**: `bin/rails generate controller Activities index show create update destroy`

**Actions to implement**:
- `create` - start a new activity (sets start_time, creates activity via AJAX/Turbo)
- `update` - stop an activity (sets end_time), can also update name/project
- `index` - list recent activities (JSON format for API calls)
- `show` - show activity details (if needed)

**Key features**:
- Use `respond_to` for JSON responses
- Handle both AJAX and Turbo Stream requests
- Include proper error handling

### 2.2 ProjectsController

**Generate**: `bin/rails generate controller Projects index show new edit create update destroy`

**Actions to implement**:
- `index` - list all projects
- `show` - show project details and associated activities
- `new` - form to create new project
- `create` - create new project
- `edit` - form to edit project
- `update` - update project name and color
- `destroy` - delete project (nullify associated activities)

**Key features**:
- Strong parameters for name and color
- Redirect after successful actions
- Handle validation errors

### 2.3 HomeController

- Keep `index` action (already exists)
- Add helper to fetch current active activity if needed
- No major changes needed

---

## Phase 3: Frontend Design (PlasticList Aesthetic)

### 3.1 Design System Setup

**Update app/assets/tailwind/daisyui-theme.mjs**

Create custom theme with:
- Color scheme: white/gray/yellow/orange
- Primary: orange (#FF6B35)
- Secondary: yellow (#FFC857)
- Background: white (#FFFFFF)
- Neutral: grays (#F5F5F5, #E0E0E0, #9E9E9E)

### 3.2 Typography

**Add to app/views/layouts/application.html.erb**:
- Pixelated font for headings: "Press Start 2P" or "VT323" via Google Fonts
- Clean sans-serif for text: Inter or system fonts
- Apply CSS classes appropriately

**Font imports**:
```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Press+Start+2P&display=swap" rel="stylesheet">
```

### 3.3 Update Layout

**Modify app/views/layouts/application.html.erb**:
- Add navigation header
- Apply design system colors via data-theme
- Load custom fonts
- Update body classes for custom theme
- Add flash message display

---

## Phase 4: Views Implementation

### 4.1 Home Page (app/views/home/index.html.erb)

**Layout**: Two-column split

**Left Column**:
- Form with text input for activity name
- Select dropdown for project (optional, shows "(No Project)" option)
- Validation messages
- Styled with Daisy UI form components

**Right Column**:
- Start button (disabled when name is empty)
- Stop button (disabled when no active activity)
- Timer display (HH:MM:SS format) - large, centered
- Current activity name display

**Features**:
- Real-time validation via Stimulus
- Timer updates every second when active
- Button states managed by controller

### 4.2 Projects Views

**app/views/projects/index.html.erb**:
- Grid of project cards
- Each card shows:
  - Color indicator (colored dot or border)
  - Project name (pixelated font)
  - Activity count
  - Edit button
- "New Project" button
- Empty state message

**app/views/projects/show.html.erb**:
- Project header with name and color
- List of associated activities with:
  - Activity name
  - Duration (formatted)
  - Start/end times
  - Link to activity details (if available)
- "Edit Project" button
- Back to projects link

**app/views/projects/new.html.erb**:
- Form with:
  - Name input (required)
  - Color picker (hex code input)
  - Preview of color
- Cancel link

**app/views/projects/edit.html.erb**:
- Same form as new
- Pre-populated with existing data
- Delete option with confirmation

**Form partial**: Create `_form.html.erb` to share between new/edit

### 4.3 Activities Views

**app/views/activities/index.html.erb**:
- Recent activities list (if needed for main UI)
- Each activity shows:
  - Name
  - Duration
  - Project (if assigned)
  - Start/end times

**app/views/activities/show.html.erb**:
- Detailed activity information
- Duration breakdown
- Project association

---

## Phase 5: Interactive Features (Stimulus)

### 5.1 Timer Controller

**Create app/javascript/controllers/timer_controller.js**:

**Features**:
- Handle start button click:
  - Validate name is present
  - Send AJAX request to create activity
  - Start timer interval
  - Disable start button, enable stop button
  - Update display to show active activity
- Handle stop button click:
  - Send AJAX request to update activity with end_time
  - Stop timer interval
  - Enable start button, disable stop button
  - Reset display
- Real-time timer updates:
  - Update display every second (HH:MM:SS format)
  - Calculate elapsed time from start_time
- Button state management:
  - Disable start button when name is empty
  - Disable stop button when no active activity

**Target elements**:
- Timer display
- Start button
- Stop button
- Name input
- Project select

### 5.2 Form Controller (optional)

**Create app/javascript/controllers/form_controller.js**:

**Features**:
- Real-time validation feedback
- Auto-disable/enable buttons based on input
- Color preview for project color input

### 5.3 Project Form Controller

**Create app/javascript/controllers/project_form_controller.js**:

**Features**:
- Live color preview
- Validate hex format
- Update preview in real-time

---

## Phase 6: Navigation & Polish

### 6.1 Add Navigation

**Create app/views/layouts/_navigation.html.erb**:

**Content**:
- Logo/title "Timely" (pixelated font)
- Navigation links:
  - Home (root path)
  - Projects (projects_path)
- Styled with custom theme colors
- Mobile responsive (hamburger menu if needed)

### 6.2 Update Main Layout

**Add to app/views/layouts/application.html.erb**:
- Navigation partial
- Flash message container
- Footer (optional)
- Apply consistent spacing and styling

### 6.3 Polish & Refine

**Visual Polish**:
- Hover effects on buttons (color shifts, scale)
- Focus states for accessibility
- Loading states for form submissions
- Smooth transitions (optional, keep minimal)
- Error styling (red accents)

**Responsive Design**:
- Stack columns on mobile
- Adjust font sizes for smaller screens
- Touch-friendly button sizes

**Micro-interactions**:
- Button press effects
- Input focus states
- Loading spinners
- Success animations (subtle)

---

## Phase 7: Testing & Validation

### 7.1 Database Validation
- Test that activities can be created without projects
- Test that projects require color field
- Test hex code validation
- Test project_id can be null in activities

### 7.2 Functionality Testing
- Test starting an activity:
  - With name only
  - With name and project
  - Validation on empty name
- Test stopping an activity:
  - Timer stops correctly
  - end_time is set
  - Duration is calculated correctly
- Test creating projects:
  - With valid name and color
  - Validation on missing fields
  - Invalid hex format
- Test editing projects:
  - Update name
  - Update color
  - Delete project
- Test timer accuracy:
  - Compare with actual elapsed time
  - Test over longer durations

### 7.3 Design Validation
- Verify aesthetic matches PlasticList inspiration:
  - White/gray/yellow/orange color scheme
  - Pixelated font for headings
  - Clean sans-serif for body text
  - Minimal, clean layout
- Check fonts load correctly
- Verify color contrast for accessibility
- Ensure responsive behavior works
- Test on different screen sizes

### 7.4 Edge Cases
- What happens when user refreshes during active timer?
- What happens with multiple tabs open?
- Handle network errors gracefully
- Handle concurrent activity attempts (prevent double-start)

---

## Order of Execution

1. **Phase 1**: Fix database schema issues (migrations)
2. **Phase 2**: Generate controllers and add actions
3. **Phase 3**: Set up custom Daisy UI theme
4. **Phase 4.1**: Implement home page with timer functionality
5. **Phase 5.1**: Create timer Stimulus controller
6. **Phase 4.2**: Implement projects CRUD views
7. **Phase 6.1**: Add navigation
8. **Phase 6.2**: Update main layout with navigation
9. **Phase 6.3**: Polish and refine
10. **Phase 7**: Test all functionality
11. **Phase 7.3**: Final design validation

---

## Notes & Considerations

### Technical Considerations
- Use Turbo Streams for seamless page updates where appropriate
- Consider using Hotwire for real-time updates (if needed in future)
- Ensure proper CSRF protection on all form submissions
- Handle timezones correctly for start/end times

### Future Enhancements (Out of Scope)
- User authentication
- Multi-user support
- Analytics and reporting
- Export functionality
- Tags/categories for activities
- Notes/descriptions for activities

### Design Notes
- Keep it minimal: avoid unnecessary animations
- Prioritize clarity and usability
- Use whitespace generously
- Maintain consistent spacing throughout
- Ensure all interactive elements have clear hover/focus states
