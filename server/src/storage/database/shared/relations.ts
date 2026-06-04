import { relations } from "drizzle-orm/relations";
import { categories, cases } from "./schema";

export const categoriesRelations = relations(categories, ({one, many}) => ({
	category: one(categories, {
		fields: [categories.parentId],
		references: [categories.id],
		relationName: "categories_parentId_categories_id"
	}),
	categories: many(categories, {
		relationName: "categories_parentId_categories_id"
	}),
	cases: many(cases),
}));

export const casesRelations = relations(cases, ({one}) => ({
	category: one(categories, {
		fields: [cases.categoryId],
		references: [categories.id]
	}),
}));