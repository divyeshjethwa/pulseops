-- Adds a display name and icon to each monitor.
-- Safe to run more than once.

ALTER TABLE public.monitors
    ADD COLUMN IF NOT EXISTS name text,
    ADD COLUMN IF NOT EXISTS icon text DEFAULT 'globe' NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'monitors_name_check'
    ) THEN
        ALTER TABLE public.monitors
            ADD CONSTRAINT monitors_name_check
            CHECK (name IS NULL OR (length(btrim(name)) BETWEEN 1 AND 60));
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'monitors_icon_check'
    ) THEN
        ALTER TABLE public.monitors
            ADD CONSTRAINT monitors_icon_check
            CHECK (icon IN ('globe', 'layers', 'apple', 'server', 'code', 'shopping-cart', 'book-open', 'smartphone', 'database', 'cloud', 'rocket', 'zap'));
    END IF;
END
$$;
