import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, pgEnum, index, uniqueIndex, jsonb, boolean } from "drizzle-orm/pg-core";
import { z } from "zod";

export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

export const userRoleEnum = pgEnum("user_role", ["admin", "business_owner", "event_organizer", "user"]);
export const businessStatusEnum = pgEnum("business_status", ["draft", "pending", "live", "rejected", "banned"]);
export const eventStatusEnum = pgEnum("event_status", ["draft", "pending", "live", "rejected", "cancelled"]);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  password: varchar("password").notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role").notNull().default("user"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const roomStatusEnum = pgEnum("room_status", ["free", "occupied", "unknown"]);
export const locationTypeEnum = pgEnum("location_type", ["building", "room", "business"]);

export const rooms = pgTable("rooms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roomNumber: text("room_number").notNull(),
  building: text("building").notNull(),
  status: roomStatusEnum("status").notNull().default("unknown"),
  distance: text("distance"),
  quietness: integer("quietness").notNull().default(5),
  groupFriendly: integer("group_friendly").notNull().default(5),
  lighting: integer("lighting").notNull().default(5),
  userId: varchar("user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const businesses = pgTable("businesses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(),
  hours: text("hours").notNull(),
  description: text("description"),
  extendedDescription: text("extended_description"),
  distance: text("distance"),
  logo: text("logo"),
  coverImage: text("cover_image"),
  isOpen: boolean("is_open").default(true),
  status: businessStatusEnum("status").notNull().default("pending"),
  userId: varchar("user_id").references(() => users.id),
  whatsapp: varchar("whatsapp"),
  phone: varchar("phone"),
  locationName: text("location_name"),
  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),
  isVerified: boolean("is_verified").default(false),
  isVisible: boolean("is_visible").default(true),
  lastUpdated: timestamp("last_updated").defaultNow(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: varchar("business_id").notNull().references(() => businesses.id),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"),
  price: decimal("price", { precision: 10, scale: 2 }),
  images: text("images").array(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const businessGallery = pgTable("business_gallery", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  businessId: varchar("business_id").notNull().references(() => businesses.id),
  imageUrl: text("image_url").notNull(),
  caption: text("caption"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  organizer: text("organizer").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  location: text("location").notNull(),
  attendees: integer("attendees").notNull().default(0),
  category: text("category").notNull(),
  image: text("image"),
  status: eventStatusEnum("status").notNull().default("pending"),
  userId: varchar("user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const locations = pgTable("locations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: locationTypeEnum("type").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 7 }).notNull(),
  longitude: decimal("longitude", { precision: 10, scale: 7 }).notNull(),
  status: roomStatusEnum("status"),
  description: text("description"),
  details: text("details"),
  userId: varchar("user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const roomRatings = pgTable("room_ratings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roomId: varchar("room_id").notNull().references(() => rooms.id),
  userId: varchar("user_id").references(() => users.id),
  quietness: integer("quietness").notNull(),
  groupFriendly: integer("group_friendly").notNull(),
  lighting: integer("lighting").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const favoriteRooms = pgTable(
  "favorite_rooms",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    roomId: varchar("room_id").notNull().references(() => rooms.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("unique_user_room").on(table.userId, table.roomId)],
);

export const favoriteBusinesses = pgTable(
  "favorite_businesses",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    businessId: varchar("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("unique_user_business").on(table.userId, table.businessId)],
);

export const favoriteEvents = pgTable(
  "favorite_events",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    eventId: varchar("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("unique_user_event").on(table.userId, table.eventId)],
);

export const eventAttendees = pgTable(
  "event_attendees",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    eventId: varchar("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
    registeredAt: timestamp("registered_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("unique_user_event_registration").on(table.userId, table.eventId)],
);

export const visitedItems = pgTable("visited_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  itemType: text("item_type").notNull(),
  itemId: varchar("item_id").notNull(),
  visitedAt: timestamp("visited_at").defaultNow().notNull(),
});

// ---- Manual Zod Insert Schemas (no drizzle-zod dependency) ----

export const insertUserSchema = z.object({
  email: z.string(),
  password: z.string(),
  firstName: z.string().nullable().optional(),
  lastName: z.string().nullable().optional(),
  profileImageUrl: z.string().nullable().optional(),
  role: z.enum(["admin", "business_owner", "event_organizer", "user"]).optional(),
});

export const insertRoomSchema = z.object({
  roomNumber: z.string().min(1),
  building: z.string().min(1),
  status: z.enum(["free", "occupied", "unknown"]).optional(),
  distance: z.string().nullable().optional(),
  quietness: z.number().int().optional(),
  groupFriendly: z.number().int().optional(),
  lighting: z.number().int().optional(),
  userId: z.string().nullable().optional(),
});

export const insertBusinessSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  hours: z.string().min(1),
  description: z.string().nullable().optional(),
  extendedDescription: z.string().nullable().optional(),
  distance: z.string().nullable().optional(),
  logo: z.string().nullable().optional(),
  coverImage: z.string().nullable().optional(),
  isOpen: z.boolean().nullable().optional(),
  status: z.enum(["draft", "pending", "live", "rejected", "banned"]).optional(),
  userId: z.string().nullable().optional(),
  whatsapp: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  locationName: z.string().nullable().optional(),
  latitude: z.string().nullable().optional(),
  longitude: z.string().nullable().optional(),
  isVerified: z.boolean().nullable().optional(),
  isVisible: z.boolean().nullable().optional(),
  lastUpdated: z.date().nullable().optional(),
});

export const insertEventSchema = z.object({
  title: z.string().min(1),
  organizer: z.string().min(1),
  date: z.string().min(1),
  time: z.string().min(1),
  location: z.string().min(1),
  attendees: z.number().int().optional(),
  category: z.string().min(1),
  image: z.string().nullable().optional(),
  status: z.enum(["draft", "pending", "live", "rejected", "cancelled"]).optional(),
  userId: z.string().nullable().optional(),
});

export const insertLocationSchema = z.object({
  name: z.string().min(1),
  type: z.enum(["building", "room", "business"]),
  latitude: z.string().min(1),
  longitude: z.string().min(1),
  status: z.enum(["free", "occupied", "unknown"]).nullable().optional(),
  description: z.string().nullable().optional(),
  details: z.string().nullable().optional(),
  userId: z.string().nullable().optional(),
});

export const insertRoomRatingSchema = z.object({
  roomId: z.string().min(1),
  userId: z.string().nullable().optional(),
  quietness: z.number().int().min(1).max(10),
  groupFriendly: z.number().int().min(1).max(10),
  lighting: z.number().int().min(1).max(10),
});

export const insertFavoriteRoomSchema = z.object({
  userId: z.string().min(1),
  roomId: z.string().min(1),
});

export const insertFavoriteBusinessSchema = z.object({
  userId: z.string().min(1),
  businessId: z.string().min(1),
});

export const insertFavoriteEventSchema = z.object({
  userId: z.string().min(1),
  eventId: z.string().min(1),
});

export const insertEventAttendeeSchema = z.object({
  userId: z.string().min(1),
  eventId: z.string().min(1),
});

export const insertProductSchema = z.object({
  businessId: z.string().min(1),
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  price: z.string().nullable().optional(),
  images: z.array(z.string()).nullable().optional(),
});

export const insertBusinessGallerySchema = z.object({
  businessId: z.string().min(1),
  imageUrl: z.string().min(1),
  caption: z.string().nullable().optional(),
});

export const insertVisitedItemSchema = z.object({
  userId: z.string().min(1),
  itemType: z.string().min(1),
  itemId: z.string().min(1),
});

export const signupSchema = insertUserSchema.extend({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = Omit<typeof users.$inferSelect, "password">;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type SignupData = z.infer<typeof signupSchema>;
export type LoginData = z.infer<typeof loginSchema>;
export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type Room = typeof rooms.$inferSelect;
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;
export type Business = typeof businesses.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;
export type InsertLocation = z.infer<typeof insertLocationSchema>;
export type Location = typeof locations.$inferSelect;
export type InsertRoomRating = z.infer<typeof insertRoomRatingSchema>;
export type RoomRating = typeof roomRatings.$inferSelect;
export type InsertFavoriteRoom = z.infer<typeof insertFavoriteRoomSchema>;
export type FavoriteRoom = typeof favoriteRooms.$inferSelect;
export type InsertFavoriteBusiness = z.infer<typeof insertFavoriteBusinessSchema>;
export type FavoriteBusiness = typeof favoriteBusinesses.$inferSelect;
export type InsertFavoriteEvent = z.infer<typeof insertFavoriteEventSchema>;
export type FavoriteEvent = typeof favoriteEvents.$inferSelect;
export type InsertEventAttendee = z.infer<typeof insertEventAttendeeSchema>;
export type EventAttendee = typeof eventAttendees.$inferSelect;
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type BusinessGallery = typeof businessGallery.$inferSelect;
export type InsertBusinessGallery = z.infer<typeof insertBusinessGallerySchema>;
export type VisitedItem = typeof visitedItems.$inferSelect;
export type InsertVisitedItem = z.infer<typeof insertVisitedItemSchema>;
