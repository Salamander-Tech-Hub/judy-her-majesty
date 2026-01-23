# Judy, Her Majesty - Hackathon Adjudication Platform

<p align="center">
  <img src="src/assets/judy.png" alt="Judy the Judge - Mascot" width="150" />
</p>

<p align="center">
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white" alt="TypeScript"></a>
  <a href="https://reactjs.org/"><img src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB" alt="React"></a>
  <a href="https://supabase.com/"><img src="https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white" alt="Supabase"></a>
  <a href="https://vitejs.dev/"><img src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white" alt="Vite"></a>
</p>

Judy, Her Majesty is a comprehensive web-based adjudication platform designed specifically for hackathons and competitive events. It streamlines the judging process by providing creators with tools to manage adjudicators, teams, and scoring criteria, while offering adjudicators an intuitive interface to score and provide feedback on participating teams.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Platform Guide](#platform-guide)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [Getting Started](#getting-started)
- [User Roles & Workflows](#user-roles--workflows)
- [Security & RLS Policies](#security--rls-policies)
- [Development](#development)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

Judy transforms the traditionally chaotic hackathon judging process into a structured, transparent, and efficient workflow. The platform addresses common pain points such as:

- **Disorganized scoring**: Replaces spreadsheets and paper forms with a centralized digital platform
- **Lack of transparency**: Provides real-time visibility into scoring progress
- **Adjudicator coordination**: Automates invitation and tracking of judges
- **Results compilation**: Automatically calculates rankings and aggregates scores
- **Feedback collection**: Ensures every score is accompanied by written remarks

The platform is designed with a mobile-responsive interface, optimized for tablet use—the most common device at hackathon judging tables.

---

## ✨ Key Features

### For Campaign Creators

#### 🎪 Campaign (Judy) Creation
- Create unlimited adjudication campaigns ("Judies")
- Define custom scoring categories with individual maximum scores
- Set up teams with unique names and numbers
- Invite adjudicators via email
- **Constraints**: Minimum 3 adjudicators, minimum 1 team

#### 👥 Adjudicator Management
- Invite unlimited adjudicators by email
- Track invitation status (pending/accepted/completed)
- View completion progress in real-time
- Remove adjudicators if needed
- Adjudicators automatically linked when they sign up with invited email
- **Prevent self-adjudication**: Creators cannot add their own email as an adjudicator

#### 🏆 Team Management
- Add teams with unique names and sequential numbers
- Edit team details after creation
- Delete teams (with automatic cleanup of associated scores)
- Enforce uniqueness for team names and numbers within each Judy

#### 🔒 Campaign Control
- Lock campaigns to prevent further score modifications
- Unlock campaigns to allow continued adjudication
- Update campaign details and categories
- Delete campaigns (cascading delete of all related data)

#### 📊 Comprehensive Results View
- **Final Rankings**: Sorted leaderboard by average scores
- **Team Remarks**: View all adjudicator feedback per team
- **Detailed Scores by Adjudicator**: 
  - Anonymized adjudicator labels (Adj. 1, Adj. 2, etc.)
  - Category-by-category breakdown
  - Individual adjudicator total scores
  - Progress tracking
- **Export capabilities**: Download results (planned feature)

### For Adjudicators

#### 📝 Scoring Interface
- Table-based scoring layout showing all teams and categories
- Real-time total score calculation per team
- Maximum score validation (prevents exceeding limits)
- **Mandatory narrative remarks** for each team scored
- Auto-save functionality on input blur
- Visual feedback for saved scores

#### 🔍 Transparency
- View all open Judies (even those not assigned to)
- Access results for any Judy
- See detailed scores from all adjudicators
- Identify own scores in results view

#### 🚫 Integrity Features
- **Creators cannot adjudicate their own Judies**
- Redirect to dashboard with error if creator attempts to access their own adjudication page

### For All Users

#### 🌐 Open Access
- All authenticated users can view all Judies
- Results are publicly accessible to signed-in users
- Promotes transparency and learning

#### 📱 Responsive Design
- Optimized for tablets (common at hackathons)
- Works seamlessly on desktop
- Mobile-friendly interface

#### 🔄 Real-time Updates
- Manual refresh buttons on key pages
- Logo click to reload/navigate
- Live score calculations

---

## 🛠 Tech Stack

### Frontend
- **React 18.3** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router v6** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Component library
- **Radix UI** - Accessible primitives
- **TanStack Query (React Query)** - Data fetching and caching
- **Lucide React** - Icon library
- **Sonner** - Toast notifications
- **React Hook Form** - Form management
- **Zod** - Schema validation

### Backend
- **Supabase** - Backend as a Service
  - **PostgreSQL** - Relational database
  - **Supabase Auth** - Authentication (email/password)
  - **Row Level Security (RLS)** - Data access policies
  - **Supabase MCP** - Database migrations and management

### Development Tools
- **ESLint** - Code linting
- **TypeScript Compiler** - Type checking
- **Bun** / **npm** - Package manager
- **Vite** - Development server and build tool

---

## 📖 Platform Guide

This section provides a step-by-step guide on how to use Judy for hackathon adjudication.

### 1. Getting Started

Before using Judy, you need to create an account. All users (creators and adjudicators) must have registered accounts.

1. Visit the Judy landing page
2. Click "Get Started" or navigate to the Sign In page
3. **Create an Account**: Enter your email and password to sign up
4. **Sign In**: If you already have an account, switch to the sign-in tab
5. After successful authentication, you'll be redirected to the Dashboard

> **Note**: All adjudicators must create an account using the email address they were invited with.

### 2. Create a Judy (Campaign)

A "Judy" is an adjudication campaign. As a creator, you'll go through 5 steps:

#### Step 1: Campaign Details
- Enter a descriptive campaign title (e.g., "TechHacks 2024 Final Round")

#### Step 2: Criteria (Optional)
- Add adjudication guidelines or criteria that adjudicators should follow when scoring
- This text will be displayed to adjudicators before they start scoring

#### Step 3: Scoring Categories
Define the categories adjudicators will score teams on, along with maximum points for each.

| Example Category | Max Score |
|-----------------|-----------|
| Identity | 35 |
| Specialness | 25 |
| UI/UX | 20 |
| Functionality | 15 |
| Bonus | 5 |
| **Total** | **100** |

- Default categories are pre-filled but can be customized
- Add, remove, or modify categories as needed

#### Step 4: Adjudicators
Invite judges by their email address.

> **Important**: Adjudicators must have an existing account before they can be added. You need at least 3 adjudicators (including yourself).

> **Note**: You (the creator) are automatically added to the adjudicator list, but **you cannot score teams in your own Judy**. You can only view results and manage the campaign. Make sure to invite at least 2 other adjudicators who will do the actual scoring.

> **Security**: You cannot add your own email address as an adjudicator in the invitation step.

#### Step 5: Teams
Add the teams that will be scored. Each team needs a unique name.

- Minimum 1 team required
- Team names must be unique within the campaign
- Teams are automatically assigned sequential numbers

Click "Create Judy" to finalize your campaign.

### 3. Scoring Teams (Adjudicators Only)

**Only invited adjudicators** (not the creator) can access the scoring interface.

1. Log in with your invited email address
2. Navigate to the Dashboard
3. Find the Judy you've been invited to and click "Explore"
4. If criteria are available, review them by clicking "View Criteria"
5. For each team:
   - Enter scores for each category (cannot exceed maximum)
   - Total score is calculated automatically
   - **Add a narrative/remark** (required) explaining your scoring rationale
   - Click "Save" to store your scores

> **Required**: You must add a narrative/remark for each team explaining your scoring rationale before saving.

### 4. Dashboard & Viewing Results

After logging in, your dashboard shows:

- **My Judies**: Campaigns you created
- **Judies I'm Adjudicating**: Campaigns where you're an invited adjudicator

#### Results Page

The Results page displays:

- **Final Rankings**: Sorted leaderboard by average scores with medals (🥇🥈🥉)
- **Team Remarks**: Click "Remarks" button to view all adjudicator feedback for a team
- **Detailed Scores by Adjudicator**:
  - Overview tab with all scores
  - Individual adjudicator tabs
  - Anonymized labels (Adj. 1, Adj. 2, etc.)
  - Category-by-category breakdown

### 5. Locking a Judy

Once all adjudicators have finished scoring, the creator can lock the Judy.

**To lock/unlock:**
1. Navigate to the Results page
2. Click the "Lock" or "Unlock" button in the header

| Status | Description |
|--------|-------------|
| **Active** | Adjudicators can still modify their scores |
| **Locked** | No score changes allowed |

> **Note**: Locking a Judy is **not permanent**. You can unlock it at any time to allow adjudicators to make further score changes if needed.

### 6. Deleting a Judy

As a creator, you can permanently delete a Judy if it's no longer needed.

**To delete a Judy:**
1. Navigate to the Results page of the Judy you want to delete
2. Click the trash icon button in the header
3. A confirmation dialog will appear
4. Click "Delete" to permanently remove the Judy, or "Cancel" to abort

> ⚠️ **Warning**: Deleting a Judy is **permanent and cannot be undone**. All associated teams, scores, adjudicator assignments, and criteria will be permanently removed.

---

## 🏗 Architecture

### Application Flow

```mermaid
graph TD
    A[User Visits App] --> B{Authenticated?}
    B -->|No| C[Landing Page]
    C --> D[Sign Up / Sign In]
    D --> E[Auth Page]
    E --> F[Dashboard]
    B -->|Yes| F
    
    F --> G{User Action}
    G --> H[Create Judy]
    G --> I[View My Judies]
    G --> J[View Judies I'm Adjudicating]
    G --> K[View All Judies]
    
    H --> L[Create Judy Page]
    L --> M[Define Categories]
    L --> N[Add Teams]
    L --> O[Invite Adjudicators]
    O --> P[Judy Created]
    
    I --> Q[Click Judy]
    J --> R[Click Judy]
    K --> S[Click Judy]
    
    Q --> T{Is Creator?}
    T -->|Yes| U[Results Page]
    T -->|No| V[Adjudication Page]
    
    R --> V
    S --> W{Has Access?}
    W -->|Creator| U
    W -->|Adjudicator| V
    W -->|Other User| U[View Only Results]
    
    V --> X[Score Teams]
    X --> Y[Add Remarks]
    Y --> Z[Save Scores]
    
    U --> AA[View Rankings]
    U --> AB[View Detailed Scores]
    U --> AC[Manage Teams]
    U --> AD[Lock/Unlock Judy]
```

### Component Architecture

```
src/
├── pages/
│   ├── Index.tsx           # Landing page with features
│   ├── Auth.tsx            # Authentication (sign up/login)
│   ├── Dashboard.tsx       # Main user dashboard
│   ├── CreateJudy.tsx      # Judy creation wizard
│   ├── Adjudication.tsx    # Scoring interface
│   ├── Results.tsx         # Results and management
│   └── NotFound.tsx        # 404 page
├── components/
│   ├── ui/                 # shadcn/ui components
│   └── NavLink.tsx         # Navigation helper
├── integrations/
│   └── supabase/
│       ├── client.ts       # Supabase client setup
│       └── types.ts        # Auto-generated TypeScript types
├── hooks/                  # Custom React hooks
├── lib/
│   └── utils.ts            # Utility functions
└── App.tsx                 # Root component with routing
```

---

## 🗄 Database Schema

### Entity Relationship Diagram

```mermaid
erDiagram
    JUDIES ||--o{ JUDY_ADJUDICATORS : has
    JUDIES ||--o{ JUDY_TEAMS : has
    JUDIES ||--o{ JUDY_SCORES : has
    JUDY_TEAMS ||--o{ JUDY_SCORES : has
    JUDY_ADJUDICATORS }o--|| JUDY_SCORES : creates

    JUDIES {
        uuid id PK
        uuid creator_id
        text title
        jsonb categories
        boolean locked
        timestamp created_at
    }
    
    JUDY_ADJUDICATORS {
        uuid id PK
        uuid judy_id FK
        uuid user_id FK
        text email
        text status
        timestamp invited_at
    }
    
    JUDY_TEAMS {
        uuid id PK
        uuid judy_id FK
        text team_name
        integer team_number
    }
    
    JUDY_SCORES {
        uuid id PK
        uuid judy_id FK
        uuid adjudicator_id FK
        uuid team_id FK
        jsonb scores
        integer total_score
        text notes
        timestamp updated_at
    }
```

### Table Details

#### `judies`
Core table storing adjudication campaign information.

| Column | Type | Description |
|--------|------|-------------|
| `id` | uuid | Primary key |
| `creator_id` | uuid | User ID of campaign creator |
| `title` | text | Campaign name |
| `categories` | jsonb | Array of `{name: string, maxScore: number}` |
| `locked` | boolean | Prevents score modifications when true |
| `created_at` | timestamp | Creation timestamp |

**Relationships:**
- One creator (user) to many Judies
- One Judy to many adjudicators, teams, and scores

#### `judy_adjudicators`
Tracks invited adjudicators for each campaign.

| Column | Type | Description |
|--------|------|-------------|
| `id` | uuid | Primary key |
| `judy_id` | uuid | References `judies.id` |
| `user_id` | uuid | Linked user ID (null until sign up) |
| `email` | text | Invited email address |
| `status` | text | `pending`, `accepted`, or `completed` |
| `invited_at` | timestamp | Invitation timestamp |

**Key Logic:**
- `user_id` is initially `NULL` when invitation is sent
- Upon sign-up, user's email is matched to pending invitations
- `user_id` is populated, linking invitation to user account

#### `judy_teams`
Stores team information for each campaign.

| Column | Type | Description |
|--------|------|-------------|
| `id` | uuid | Primary key |
| `judy_id` | uuid | References `judies.id` |
| `team_name` | text | Team name (unique per Judy) |
| `team_number` | integer | Team number (unique per Judy) |

**Constraints:**
- Unique team names per Judy
- Unique team numbers per Judy

#### `judy_scores`
Individual adjudicator scores for teams.

| Column | Type | Description |
|--------|------|-------------|
| `id` | uuid | Primary key |
| `judy_id` | uuid | References `judies.id` |
| `adjudicator_id` | uuid | User ID of adjudicator |
| `team_id` | uuid | References `judy_teams.id` |
| `scores` | jsonb | Object mapping category names to scores |
| `total_score` | integer | Sum of all category scores |
| `notes` | text | **Mandatory** adjudicator remarks |
| `updated_at` | timestamp | Last modification timestamp |

**Example `scores` JSONB:**
```json
{
  "Innovation": 30,
  "Technical Execution": 25,
  "Presentation": 20
}
```

For detailed database setup instructions, see [SUPABASE.md](./SUPABASE.md).

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or higher) - [Install via nvm](https://github.com/nvm-sh/nvm)
- **npm** or **bun** - Package manager
- **Git** - Version control
- **Supabase Account** - [Sign up for free](https://supabase.com/)

### Installation

1. **Clone the repository**
   ```bash
   git clone <YOUR_GIT_URL>
   cd judy-her-majesty
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   bun install
   ```

3. **Environment Setup**
   
   Copy the example environment file and fill in your Supabase credentials:
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` with your Supabase project details:
   ```env
   VITE_SUPABASE_PROJECT_ID="your-project-id"
   VITE_SUPABASE_PUBLISHABLE_KEY="sb_publishable_your-key"
   VITE_SUPABASE_URL="https://your-project-id.supabase.co"
   ```
   
   Get these values from your [Supabase Dashboard](https://supabase.com/dashboard):
   - Go to your project settings
   - Navigate to API settings
   - Copy the Project URL and Publishable Key
   - The Project ID is in your project URL

4. **Set up the database**
   
   Follow the instructions in [SUPABASE.md](./SUPABASE.md) to create the database tables and policies using Supabase MCP tools.

5. **Start the development server**
   ```bash
   npm run dev
   # or
   bun dev
   ```

6. **Open your browser**
   
   Navigate to `http://localhost:5173` (or the port shown in your terminal)

### First-Time Setup

1. **Create an account**: Sign up with email and password
2. **Verify email** (optional): Check your inbox for verification link
3. **Create your first Judy**:
   - Navigate to "Create Judy" from the dashboard
   - Add at least 3 adjudicators (including yourself)
   - Add at least 1 team
   - Define scoring categories
4. **Invite adjudicators**: They'll receive access when they sign up with invited emails
5. **Start adjudicating**: Visit the Adjudication page to score teams

---

## 👤 User Roles & Workflows

### Campaign Creator Workflow

```mermaid
sequenceDiagram
    actor Creator
    participant Dashboard
    participant CreateJudy
    participant Database
    participant Results
    
    Creator->>Dashboard: Navigate to Dashboard
    Creator->>CreateJudy: Click "Create Judy"
    CreateJudy->>Creator: Show creation form
    
    Creator->>CreateJudy: Enter title & categories
    CreateJudy->>Creator: Add teams (min 1)
    CreateJudy->>Creator: Add adjudicators (min 3)
    
    Creator->>CreateJudy: Submit creation
    CreateJudy->>Database: Insert judy, teams, adjudicators
    Database-->>CreateJudy: Confirm creation
    CreateJudy->>Dashboard: Redirect to dashboard
    
    Note over Creator,Dashboard: Adjudicators receive invitations
    
    Creator->>Dashboard: View "My Judies"
    Creator->>Results: Click Judy to view results
    Results->>Database: Fetch scores, teams, adjudicators
    Database-->>Results: Return data
    Results->>Creator: Display rankings & scores
    
    alt Lock campaign
        Creator->>Results: Click "Lock Judy"
        Results->>Database: Update locked=true
        Database-->>Results: Confirm lock
        Note over Results: No more score modifications allowed
    end
    
    alt Manage teams
        Creator->>Results: Edit/Delete teams
        Results->>Database: Update judy_teams
        Database-->>Results: Confirm changes
    end
```

**Key Responsibilities:**
- Define campaign structure (categories, teams)
- Invite and manage adjudicators
- Monitor adjudication progress
- Lock campaigns when complete
- View and analyze results
- Manage teams and adjudicators

**Restrictions:**
- Cannot adjudicate their own campaigns
- Cannot add their own email as an adjudicator
- Cannot unlock campaigns once locked (only creators can)

### Adjudicator Workflow

```mermaid
sequenceDiagram
    actor Adjudicator
    participant Auth
    participant Dashboard
    participant Adjudication
    participant Database
    
    Adjudicator->>Auth: Sign up with invited email
    Auth->>Database: Create user account
    Database->>Database: Link pending invitations to user_id
    Auth->>Dashboard: Redirect to dashboard
    
    Dashboard->>Database: Fetch judies where user is adjudicator
    Database-->>Dashboard: Return "Judies I'm Adjudicating"
    Dashboard->>Adjudicator: Display assigned Judies
    
    Adjudicator->>Dashboard: Click Judy
    Dashboard->>Adjudication: Navigate to scoring page
    
    Adjudication->>Database: Fetch teams, categories, existing scores
    Database-->>Adjudication: Return data
    Adjudication->>Adjudicator: Display scoring table
    
    loop For each team
        Adjudicator->>Adjudication: Enter scores for each category
        Adjudication->>Adjudication: Calculate total score
        Adjudication->>Adjudicator: Show validation (max scores)
        
        Adjudicator->>Adjudication: Enter mandatory remarks
        Adjudication->>Adjudication: Validate remarks not empty
        
        Adjudicator->>Adjudication: Click "Save Scores"
        Adjudication->>Database: Upsert judy_scores
        Database-->>Adjudication: Confirm save
        Adjudication->>Adjudicator: Show success toast
    end
    
    Adjudicator->>Dashboard: Return to dashboard
    Note over Adjudicator: Can view results at any time
```

**Key Responsibilities:**
- Sign up with invited email
- Score teams across defined categories
- Provide narrative remarks for each team
- Submit scores before campaign is locked

**Restrictions:**
- Cannot modify scores after campaign is locked
- Cannot delete their own scores
- Cannot create campaigns (must be invited)

### General User Workflow

All authenticated users can:
- **View all Judies**: Browse entire list of campaigns
- **Access results**: See rankings and scores for any Judy
- **Read remarks**: View adjudicator feedback on teams
- **Monitor progress**: See which adjudicators have completed scoring

This promotes transparency and allows users to learn from other events.

---

## 🔐 Security & RLS Policies

Judy uses PostgreSQL Row Level Security (RLS) to enforce fine-grained access control at the database level. All policies follow the principle of least privilege.

### `judies` Table Policies

| Policy Name | Command | Condition | Description |
|------------|---------|-----------|-------------|
| Users can view judies based on role | SELECT | Creator or adjudicator | Users can see campaigns they're involved in |
| Users can create judies | INSERT | `auth.uid() = creator_id` | Users can only create campaigns as themselves |
| Creators can update their judies | UPDATE | `auth.uid() = creator_id` | Only campaign creator can modify it |
| Creators can delete their judies | DELETE | `auth.uid() = creator_id` | Only campaign creator can delete it |

### `judy_adjudicators` Table Policies

| Policy Name | Command | Condition | Description |
|------------|---------|-----------|-------------|
| Creators and adjudicators can view adjudicators | SELECT | Creator or adjudicator check | Users can see who's adjudicating |
| Creators can insert adjudicators | INSERT | Judy creator check | Only creator can add adjudicators |
| Adjudicators can update their own status | UPDATE | `user_id = auth.uid()` OR email match | Adjudicators can claim invitations |
| Creators can delete adjudicators | DELETE | Judy creator check | Only creator can remove adjudicators |

**Key Logic:**
- Email matching allows uninvited users to claim invitations upon sign-up
- Status updates enable adjudicators to mark completion

### `judy_teams` Table Policies

| Policy Name | Command | Condition | Description |
|------------|---------|-----------|-------------|
| Creators and adjudicators can view teams | SELECT | Creator or adjudicator check | Users can see team lists |
| Creators can insert teams | INSERT | Judy creator check | Only creator can add teams |
| Creators can update teams | UPDATE | Judy creator check | Only creator can modify teams |
| Creators can delete teams | DELETE | Judy creator check | Only creator can remove teams |

### `judy_scores` Table Policies

| Policy Name | Command | Condition | Description |
|------------|---------|-----------|-------------|
| Creators and adjudicators can view scores | SELECT | Creator or adjudicator check | Users can see scores (transparency) |
| Adjudicators can insert their own scores | INSERT | Is adjudicator AND NOT locked | Adjudicators can add scores if campaign open |
| Adjudicators can update their own scores | UPDATE | `adjudicator_id = auth.uid()` AND NOT locked | Adjudicators can modify own scores if unlocked |
| **DELETE not allowed** | DELETE | N/A | Scores cannot be deleted (audit trail) |

**Security Features:**
- **Locked campaigns**: Prevents score modifications when `judies.locked = true`
- **Audit trail**: No deletion of scores preserves history
- **Creator separation**: Creators cannot adjudicate their own campaigns (application-level enforcement)

### Helper Functions

#### `is_judy_adjudicator(_judy_id uuid, _user_id uuid)`
Security definer function to check if a user is an adjudicator for a Judy. Breaks circular RLS dependencies.

```sql
CREATE OR REPLACE FUNCTION is_judy_adjudicator(_judy_id uuid, _user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM judy_adjudicators
    WHERE judy_id = _judy_id
    AND user_id = _user_id
  );
END;
$$ LANGUAGE sql STABLE SECURITY DEFINER;
```

For complete database setup instructions, see [SUPABASE.md](./SUPABASE.md).

---

## 💻 Development

### Code Structure

**React Patterns Used:**
- **Functional Components**: All components use hooks
- **Custom Hooks**: `use-mobile.tsx`, `use-toast.ts`
- **Context API**: Not currently used (state managed at page level)
- **React Query**: For data fetching, caching, and mutations

**State Management:**
- Local state with `useState` for UI interactions
- React Query for server state
- Supabase client for database operations

### Key Development Patterns

#### 1. Authentication Check
```typescript
const checkAuth = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    navigate("/auth");
    return;
  }
  setUser(session.user);
};
```

#### 2. Fetching Data with RLS
```typescript
const { data: judies } = await supabase
  .from("judies")
  .select("*")
  .order("created_at", { ascending: false });
```
RLS automatically filters based on user's permissions.

#### 3. Real-time Score Calculation
```typescript
const calculateTotal = (teamId: string) => {
  const teamScores = scores[teamId] || {};
  return categories.reduce((sum, cat) => 
    sum + (teamScores[cat.name] || 0), 0
  );
};
```

#### 4. Upsert Pattern for Scores
```typescript
await supabase.from("judy_scores").upsert({
  judy_id: judyId,
  adjudicator_id: userId,
  team_id: teamId,
  scores: scoresObject,
  total_score: totalScore,
  notes: remarks,
  updated_at: new Date().toISOString()
});
```

### Common Development Tasks

#### Adding a New Page
1. Create component in `src/pages/NewPage.tsx`
2. Add route in `src/App.tsx`:
   ```typescript
   <Route path="/new-page" element={<NewPage />} />
   ```
3. Add navigation links in relevant pages

#### Adding a New Database Column
1. **DO NOT** manually edit `src/integrations/supabase/types.ts`
2. Use Supabase MCP tools to create migrations (see [SUPABASE.md](./SUPABASE.md))
3. Or use Supabase Dashboard to modify schema
4. Regenerate types using Supabase CLI or Dashboard

#### Styling Guidelines
- Use Tailwind CSS utility classes
- Prefer semantic tokens from `index.css` and `tailwind.config.ts`
- Use shadcn/ui components for consistency
- Maintain mobile-responsive design

### Testing Locally

1. **Test authentication flow**:
   - Sign up with new email
   - Log out and log back in
   - Verify session persistence

2. **Test creator workflow**:
   - Create Judy with multiple adjudicators
   - Add teams
   - Lock and unlock campaign
   - Verify you cannot add your own email as adjudicator

3. **Test adjudicator workflow**:
   - Sign up with invited email
   - Verify Judy appears in "Judies I'm Adjudicating"
   - Score teams with remarks
   - Verify save functionality

4. **Test RLS policies**:
   - Ensure users can't modify others' campaigns
   - Verify locked campaigns prevent score changes
   - Test creator restrictions on adjudication

---

## 📁 Project Structure

```
judy-her-majesty/
├── .env.example                  # Example environment variables
├── .env.local                    # Your local environment (gitignored)
├── README.md                     # This file
├── SUPABASE.md                   # Database setup guide
├── package.json                  # Dependencies and scripts
├── tailwind.config.ts            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
├── vite.config.ts                # Vite build configuration
├── index.html                    # HTML entry point
│
├── public/
│   ├── favicon.ico               # App icon
│   ├── robots.txt                # SEO crawler instructions
│   └── placeholder.svg           # Placeholder image
│
├── src/
│   ├── main.tsx                  # React entry point
│   ├── App.tsx                   # Root component with routing
│   ├── App.css                   # Global styles
│   ├── index.css                 # Tailwind directives & custom CSS
│   ├── vite-env.d.ts             # Vite type definitions
│   │
│   ├── pages/                    # Page components
│   │   ├── Index.tsx             # Landing page
│   │   ├── Auth.tsx              # Sign up / Sign in
│   │   ├── Dashboard.tsx         # User dashboard
│   │   ├── CreateJudy.tsx        # Judy creation wizard
│   │   ├── Adjudication.tsx      # Scoring interface
│   │   ├── Results.tsx           # Results & management
│   │   └── NotFound.tsx          # 404 page
│   │
│   ├── components/               # Reusable components
│   │   ├── NavLink.tsx           # Navigation helper
│   │   └── ui/                   # shadcn/ui components
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── dialog.tsx
│   │       ├── input.tsx
│   │       ├── table.tsx
│   │       ├── tabs.tsx
│   │       └── ... (40+ components)
│   │
│   ├── hooks/                    # Custom React hooks
│   │   ├── use-mobile.tsx        # Mobile detection
│   │   └── use-toast.ts          # Toast notifications
│   │
│   ├── lib/
│   │   ├── utils.ts              # Utility functions (cn, etc.)
│   │   └── errorHandler.ts       # Error handling utilities
│   │
│   └── integrations/
│       └── supabase/
│           ├── client.ts         # Supabase client configuration
│           └── types.ts          # Database types (auto-generated)
│
└── .gitignore                    # Git ignore rules
```

### Important Files

- **`src/App.tsx`**: Main routing configuration
- **`src/pages/CreateJudy.tsx`**: Judy creation logic with validation
- **`src/pages/Adjudication.tsx`**: Scoring interface with real-time calculations
- **`src/pages/Results.tsx`**: Results display, team management, locking
- **`src/integrations/supabase/client.ts`**: Supabase client configuration
- **`src/integrations/supabase/types.ts`**: Auto-generated types (regenerate after schema changes)
- **`SUPABASE.md`**: Database setup and migration guide

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

### Making Changes

1. **Fork and Clone**:
   ```bash
   git clone <YOUR_FORK_URL>
   cd judy-her-majesty
   ```

2. **Create a Feature Branch**:
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Make Your Changes**:
   - Follow the code style and patterns
   - Add tests if applicable
   - Update documentation as needed

4. **Commit Your Changes**:
   ```bash
   git commit -m 'Add amazing feature'
   ```

5. **Push and Open a Pull Request**:
   ```bash
   git push origin feature/amazing-feature
   ```

### Development Guidelines

- **Keep it simple**: Avoid over-engineering
- **Test thoroughly**: Verify authentication, RLS policies, and edge cases
- **Mobile-first**: Ensure responsive design works on tablets
- **Type safety**: Use TypeScript types properly
- **Component reuse**: Leverage shadcn/ui components
- **Security first**: Never bypass RLS policies
- **Documentation**: Update README.md and SUPABASE.md when making significant changes

### Code Style

- Use TypeScript for all new code
- Follow React best practices (functional components, hooks)
- Use Tailwind CSS for styling
- Prefer shadcn/ui components over custom implementations
- Write clear, descriptive commit messages

---

## 📜 License

This project is open source and available under the [MIT License](LICENSE).

---

## 🙏 Acknowledgments

- **Supabase** - Backend infrastructure and database
- **shadcn/ui** - Component library
- **Radix UI** - Accessible primitives
- **Tailwind CSS** - Styling framework
- **React Team** - Amazing framework
- **Vite Team** - Fast build tool

---

## 📞 Support

For issues, questions, or feature requests:

- **GitHub Issues**: Open an issue on the repository
- **Documentation**: Check [SUPABASE.md](./SUPABASE.md) for database setup
- **Supabase Docs**: [https://supabase.com/docs](https://supabase.com/docs)

---

## 🎓 Learning Resources

- [Supabase Documentation](https://supabase.com/docs)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com/)
- [Vite Documentation](https://vitejs.dev/)

---

**Built with ❤️ for hackathon communities**
