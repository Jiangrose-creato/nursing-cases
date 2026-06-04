import { pgTable, foreignKey, serial, varchar, integer, timestamp, index, text } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const categories = pgTable("categories", {
	id: serial().primaryKey().notNull(),
	name: varchar({ length: 100 }).notNull(),
	parentId: integer("parent_id"),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
	foreignKey({
			columns: [table.parentId],
			foreignColumns: [table.id],
			name: "categories_parent_id_fkey"
		}).onDelete("cascade"),
]);

export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

export const cases = pgTable("cases", {
	id: serial().primaryKey().notNull(),
	title: varchar({ length: 255 }).notNull(),
	summary: text(),
	content: text().notNull(),
	categoryId: integer("category_id"),
	tags: text().array().default([""]),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
	updatedAt: timestamp("updated_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
	index("idx_cases_category").using("btree", table.categoryId.asc().nullsLast().op("int4_ops")),
	index("idx_cases_content").using("gin", sql`to_tsvector('simple'::regconfig, content)`),
	index("idx_cases_tags").using("gin", table.tags.asc().nullsLast().op("array_ops")),
	index("idx_cases_title").using("gin", sql`to_tsvector('simple'::regconfig, (title)::text)`),
	foreignKey({
			columns: [table.categoryId],
			foreignColumns: [categories.id],
			name: "cases_category_id_fkey"
		}).onDelete("set null"),
]);
