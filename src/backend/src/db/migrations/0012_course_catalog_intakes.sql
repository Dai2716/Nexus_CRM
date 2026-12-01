-- PA5 F05: additive course, intake and Lead matching data. Null means "not configured".
ALTER TABLE courses
  ADD COLUMN program text,
  ADD COLUMN curriculum text,
  ADD COLUMN level text CHECK (level IN ('A1','A2','B1','B2','C1','C2')),
  ADD COLUMN duration_weeks integer CHECK (duration_weeks > 0),
  ADD COLUMN version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE class_intakes
  ADD COLUMN schedule_slots text[],
  ADD CONSTRAINT class_intakes_schedule_slots_check CHECK (
    cardinality(schedule_slots) > 0 AND array_position(schedule_slots, NULL) IS NULL
    AND schedule_slots <@ ARRAY['weekday_morning','weekday_afternoon','weekday_evening',
      'weekend_morning','weekend_afternoon','weekend_evening']::text[]);

ALTER TABLE leads
  ADD COLUMN availability_slots text[],
  ADD CONSTRAINT leads_availability_slots_check CHECK (
    cardinality(availability_slots) > 0 AND array_position(availability_slots, NULL) IS NULL
    AND availability_slots <@ ARRAY['weekday_morning','weekday_afternoon','weekday_evening',
      'weekend_morning','weekend_afternoon','weekend_evening']::text[]);
