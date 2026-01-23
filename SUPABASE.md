# Supabase Database Setup Guide

This guide explains how to create tables and Row Level Security (RLS) policies in Supabase using the Supabase MCP (Model Context Protocol) tools.

## Prerequisites

- Supabase project configured with MCP
- Access to Supabase MCP tools in your development environment

## Overview

When setting up a Supabase database schema, follow this order:

1. **Create Tables** - Define your table structure
2. **Create Functions** - Helper functions that may reference tables
3. **Create Indexes** - Improve query performance
4. **Create Foreign Keys** - Establish relationships
5. **Enable RLS** - Turn on Row Level Security
6. **Create Policies** - Define access control rules

## Step-by-Step Process

### Step 1: Create Tables

Create your tables first. Use descriptive migration names with timestamps.

```sql
-- Migration: create_tables
CREATE TABLE public.your_table (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    title text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT your_table_pkey PRIMARY KEY (id)
);
```

**Important Notes:**
- Always use `uuid` for primary keys with `gen_random_uuid()` as default
- Use `timestamp with time zone` for timestamps
- Add constraints (CHECK, UNIQUE) at table creation
- Use `NOT NULL` for required fields

### Step 2: Create Helper Functions

Create functions that may reference your tables. Functions should be created **after** the tables they reference.

```sql
-- Migration: create_functions
CREATE OR REPLACE FUNCTION public.is_user_authorized(_user_id uuid, _resource_id uuid) 
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.your_table
    WHERE id = _resource_id
      AND user_id = _user_id
  )
$$;
```

**Function Best Practices:**
- Use `SECURITY DEFINER` for functions that need elevated privileges
- Use `STABLE` for functions that don't modify data
- Always set `search_path` to prevent SQL injection
- Validate inputs (especially for email functions)

### Step 3: Create Indexes

Add indexes on foreign keys and frequently queried columns.

```sql
-- Migration: create_indexes
CREATE INDEX idx_your_table_user_id ON public.your_table USING btree (user_id);
CREATE INDEX idx_your_table_created_at ON public.your_table USING btree (created_at);
```

### Step 4: Create Foreign Keys

Establish relationships between tables.

```sql
-- Migration: create_foreign_keys
ALTER TABLE public.your_table
    ADD CONSTRAINT your_table_user_id_fkey 
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
```

**Foreign Key Options:**
- `ON DELETE CASCADE` - Delete related records when parent is deleted
- `ON DELETE SET NULL` - Set foreign key to NULL when parent is deleted
- `ON DELETE RESTRICT` - Prevent deletion if related records exist

### Step 5: Enable Row Level Security

Enable RLS on all tables that contain user data.

```sql
-- Migration: enable_rls
ALTER TABLE public.your_table ENABLE ROW LEVEL SECURITY;
```

### Step 6: Create RLS Policies

Create policies to control access. Common patterns:

#### Insert Policy (Users can create their own records)
```sql
CREATE POLICY "Users can create their own records" 
ON public.your_table 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);
```

#### Select Policy (Users can view their own records)
```sql
CREATE POLICY "Users can view their own records" 
ON public.your_table 
FOR SELECT 
USING (auth.uid() = user_id);
```

#### Update Policy (Users can update their own records)
```sql
CREATE POLICY "Users can update their own records" 
ON public.your_table 
FOR UPDATE 
USING (auth.uid() = user_id);
```

#### Delete Policy (Users can delete their own records)
```sql
CREATE POLICY "Users can delete their own records" 
ON public.your_table 
FOR DELETE 
USING (auth.uid() = user_id);
```

#### Complex Policy (Using helper functions)
```sql
CREATE POLICY "Users can view authorized resources" 
ON public.your_table 
FOR SELECT 
USING (
  auth.uid() = user_id 
  OR public.is_user_authorized(auth.uid(), id)
);
```

## Using Supabase MCP Tools

### Apply Migrations

Use the `mcp_supabase_apply_migration` tool to create migrations:

```typescript
// Example: Creating tables
mcp_supabase_apply_migration({
  name: "create_tables",
  query: `
    CREATE TABLE public.example (
      id uuid DEFAULT gen_random_uuid() NOT NULL,
      name text NOT NULL,
      CONSTRAINT example_pkey PRIMARY KEY (id)
    );
  `
});
```

### Check Existing Tables

```typescript
mcp_supabase_list_tables({ schemas: ['public'] });
```

### List Migrations

```typescript
mcp_supabase_list_migrations();
```

### Execute SQL (for queries, not DDL)

```typescript
mcp_supabase_execute_sql({
  query: "SELECT * FROM public.example LIMIT 10;"
});
```

## Common Patterns

### Pattern 1: Creator/Owner Access
```sql
-- Creator can do everything
CREATE POLICY "Creators can manage" 
ON public.resources 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = resources.project_id 
    AND projects.creator_id = auth.uid()
  )
);
```

### Pattern 2: Team Member Access
```sql
-- Team members can view
CREATE POLICY "Team members can view" 
ON public.resources 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.team_members
    WHERE team_members.project_id = resources.project_id
    AND team_members.user_id = auth.uid()
  )
);
```

### Pattern 3: Conditional Access (Locked Resources)
```sql
-- Can only modify if not locked
CREATE POLICY "Users can update when unlocked" 
ON public.resources 
FOR UPDATE 
USING (
  auth.uid() = user_id 
  AND NOT EXISTS (
    SELECT 1 FROM public.projects
    WHERE projects.id = resources.project_id 
    AND projects.locked = true
  )
);
```

## Best Practices

1. **Migration Naming**: Use descriptive names with timestamps
   - ✅ `create_user_tables`
   - ✅ `add_rls_policies`
   - ❌ `migration1`

2. **Break Down Migrations**: Create separate migrations for:
   - Tables
   - Functions
   - Indexes/Foreign Keys
   - RLS Policies

3. **Test Policies**: Always test your policies with different user roles

4. **Use Helper Functions**: Create reusable functions for common checks

5. **Validate Inputs**: Always validate email formats and other inputs in functions

6. **Security**: 
   - Always enable RLS on user-facing tables
   - Use `SECURITY DEFINER` carefully
   - Set `search_path` in functions

## Troubleshooting

### Error: "relation does not exist"
- **Cause**: Function references a table before it's created
- **Solution**: Create tables before functions that reference them

### Error: "syntax error"
- **Cause**: Incorrect SQL syntax, often with parentheses
- **Solution**: Simplify complex policy conditions, test incrementally

### Policies Not Working
- Check that RLS is enabled: `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`
- Verify `auth.uid()` is available (user must be authenticated)
- Test policies with `mcp_supabase_execute_sql` using different user contexts

## Example: Complete Schema Setup

Here's a complete example following the recommended order:

```sql
-- Step 1: Create Tables
CREATE TABLE public.projects (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    creator_id uuid NOT NULL,
    title text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT projects_pkey PRIMARY KEY (id)
);

-- Step 2: Create Functions (after tables exist)
CREATE OR REPLACE FUNCTION public.is_project_member(_user_id uuid, _project_id uuid) 
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.project_members
    WHERE project_id = _project_id AND user_id = _user_id
  )
$$;

-- Step 3: Create Indexes
CREATE INDEX idx_projects_creator_id ON public.projects USING btree (creator_id);

-- Step 4: Create Foreign Keys
ALTER TABLE public.projects
    ADD CONSTRAINT projects_creator_id_fkey 
    FOREIGN KEY (creator_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Step 5: Enable RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Step 6: Create Policies
CREATE POLICY "Users can create projects" 
ON public.projects FOR INSERT 
WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Users can view their projects" 
ON public.projects FOR SELECT 
USING (
  creator_id = auth.uid() 
  OR public.is_project_member(auth.uid(), id)
);
```

## Additional Resources

- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [PostgreSQL Functions](https://www.postgresql.org/docs/current/sql-createfunction.html)
- [Supabase MCP Documentation](https://supabase.com/docs)
