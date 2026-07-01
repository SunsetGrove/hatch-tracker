CREATE TYPE "public"."payment_method" AS ENUM('cash', 'venmo', 'paypal', 'square', 'zelle', 'check', 'other');--> statement-breakpoint
CREATE TYPE "public"."sale_type" AS ENUM('hatching_eggs', 'day_old', 'started', 'juvenile', 'adult', 'breeding_pair_trio');--> statement-breakpoint
CREATE TYPE "public"."tray_state" AS ENUM('active', 'archived');--> statement-breakpoint
CREATE TYPE "public"."tray_status" AS ENUM('active', 'lockdown', 'complete');--> statement-breakpoint
CREATE TABLE "farm_egg_sources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"farm_id" uuid NOT NULL,
	"label" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "farms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"season_year" integer NOT NULL,
	"owner_contact" text,
	"notes_tagline" text,
	"inc_temp_default" text DEFAULT '99.5' NOT NULL,
	"inc_humidity_default" integer DEFAULT 50 NOT NULL,
	"lockdown_humidity_default" integer DEFAULT 70 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "planner_blackouts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"farm_id" uuid NOT NULL,
	"name" text NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"buffer_days" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "planner_streams" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"farm_id" uuid NOT NULL,
	"name" text NOT NULL,
	"species_id" uuid NOT NULL,
	"breed_strain" text,
	"first_set_date" date NOT NULL,
	"interval_days" integer NOT NULL,
	"cycle_count" integer DEFAULT 12 NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sales" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"farm_id" uuid NOT NULL,
	"sale_date" date NOT NULL,
	"buyer_name" text NOT NULL,
	"buyer_contact" text,
	"buyer_notes" text,
	"species_id" uuid,
	"breed_strain" text,
	"sale_type" "sale_type" NOT NULL,
	"qty" integer NOT NULL,
	"price_per_unit_cents" integer NOT NULL,
	"total_sale_cents" integer NOT NULL,
	"deposit_received_cents" integer DEFAULT 0 NOT NULL,
	"balance_due_cents" integer NOT NULL,
	"paid_in_full" boolean DEFAULT false NOT NULL,
	"payment_method" "payment_method",
	"from_hatch_tray_id" uuid,
	"from_hatch_label" text,
	"sale_pickup_date" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "species_ref" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"farm_id" uuid,
	"name" text NOT NULL,
	"hatch_days" integer NOT NULL,
	"candle_day" integer NOT NULL,
	"lockdown_day" integer NOT NULL,
	"pickup_day" integer NOT NULL,
	"forced_air_temp_f" text,
	"still_air_temp_f" text,
	"inc_humidity_pct" text,
	"lockdown_humidity_pct" text,
	"notes" text,
	"is_system_default" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trays" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"farm_id" uuid NOT NULL,
	"state" "tray_state" DEFAULT 'active' NOT NULL,
	"batch_tray_id" text NOT NULL,
	"species_id" uuid NOT NULL,
	"breed_strain" text,
	"egg_source" text,
	"source_notes" text,
	"egg_age_at_set_days" integer,
	"set_date" date NOT NULL,
	"status" "tray_status" DEFAULT 'active' NOT NULL,
	"eggs_set" integer DEFAULT 0 NOT NULL,
	"viable_at_candle" integer,
	"into_lockdown" integer,
	"hatched" integer,
	"dead_in_shell" integer,
	"culled_weak" integer,
	"inc_temp_f" text,
	"inc_humidity_pct" integer,
	"lockdown_humidity_pct" integer,
	"notes" text,
	"pickup_date_actual" date,
	"outcome_notes" text,
	"archive_season_year" integer,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "farm_egg_sources" ADD CONSTRAINT "farm_egg_sources_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "farms" ADD CONSTRAINT "farms_owner_user_id_users_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "planner_blackouts" ADD CONSTRAINT "planner_blackouts_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "planner_streams" ADD CONSTRAINT "planner_streams_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "planner_streams" ADD CONSTRAINT "planner_streams_species_id_species_ref_id_fk" FOREIGN KEY ("species_id") REFERENCES "public"."species_ref"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales" ADD CONSTRAINT "sales_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales" ADD CONSTRAINT "sales_species_id_species_ref_id_fk" FOREIGN KEY ("species_id") REFERENCES "public"."species_ref"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales" ADD CONSTRAINT "sales_from_hatch_tray_id_trays_id_fk" FOREIGN KEY ("from_hatch_tray_id") REFERENCES "public"."trays"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "species_ref" ADD CONSTRAINT "species_ref_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trays" ADD CONSTRAINT "trays_farm_id_farms_id_fk" FOREIGN KEY ("farm_id") REFERENCES "public"."farms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trays" ADD CONSTRAINT "trays_species_id_species_ref_id_fk" FOREIGN KEY ("species_id") REFERENCES "public"."species_ref"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "farm_egg_sources_farm_id_idx" ON "farm_egg_sources" USING btree ("farm_id");--> statement-breakpoint
CREATE INDEX "planner_blackouts_farm_id_idx" ON "planner_blackouts" USING btree ("farm_id");--> statement-breakpoint
CREATE INDEX "planner_streams_farm_id_idx" ON "planner_streams" USING btree ("farm_id");--> statement-breakpoint
CREATE INDEX "sales_farm_id_sale_date_idx" ON "sales" USING btree ("farm_id","sale_date");--> statement-breakpoint
CREATE INDEX "species_ref_farm_id_idx" ON "species_ref" USING btree ("farm_id");--> statement-breakpoint
CREATE INDEX "trays_farm_id_state_idx" ON "trays" USING btree ("farm_id","state");--> statement-breakpoint
CREATE INDEX "trays_farm_id_status_idx" ON "trays" USING btree ("farm_id","status");