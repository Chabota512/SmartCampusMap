import { db } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import {
  users, rooms, businesses, events, locations,
  roomRatings, favoriteRooms, favoriteBusinesses, favoriteEvents,
  eventAttendees, visitedItems, products, businessGallery,
  type UpsertUser, type User, type Room, type InsertRoom,
  type Business, type InsertBusiness, type Event, type InsertEvent,
  type Location, type InsertLocation, type RoomRating, type InsertRoomRating,
  type FavoriteRoom, type FavoriteBusiness, type FavoriteEvent,
  type EventAttendee, type VisitedItem, type InsertVisitedItem,
  type Product, type InsertProduct, type BusinessGallery, type InsertBusinessGallery,
} from "@workspace/db";

export class DatabaseStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    if (!user) return undefined;
    const { password: _pw, ...rest } = user;
    return rest as User;
  }

  async getUserByEmail(email: string): Promise<(User & { password: string }) | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user as (User & { password: string }) | undefined;
  }

  async createUser(data: UpsertUser): Promise<User> {
    const [user] = await db.insert(users).values(data).returning();
    if (!user) throw new Error("Failed to create user");
    const { password: _pw, ...rest } = user;
    return rest as User;
  }

  async updateUser(id: string, data: Partial<UpsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users).set({ ...data, updatedAt: new Date() }).where(eq(users.id, id)).returning();
    if (!user) return undefined;
    const { password: _pw, ...rest } = user;
    return rest as User;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async getRooms(): Promise<Room[]> {
    return db.select().from(rooms).orderBy(desc(rooms.createdAt));
  }

  async getRoom(id: string): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.id, id));
    return room;
  }

  async createRoom(data: InsertRoom): Promise<Room> {
    const [room] = await db.insert(rooms).values(data).returning();
    if (!room) throw new Error("Failed to create room");
    return room;
  }

  async updateRoom(id: string, data: Partial<InsertRoom>): Promise<Room | undefined> {
    const [room] = await db.update(rooms).set(data).where(eq(rooms.id, id)).returning();
    return room;
  }

  async deleteRoom(id: string): Promise<void> {
    await db.delete(rooms).where(eq(rooms.id, id));
  }

  async getBusinesses(): Promise<Business[]> {
    return db.select().from(businesses).orderBy(desc(businesses.createdAt));
  }

  async getBusiness(id: string): Promise<Business | undefined> {
    const [business] = await db.select().from(businesses).where(eq(businesses.id, id));
    return business;
  }

  async getBusinessByUserId(userId: string): Promise<Business[]> {
    return db.select().from(businesses).where(eq(businesses.userId, userId));
  }

  async createBusiness(data: InsertBusiness): Promise<Business> {
    const [business] = await db.insert(businesses).values(data).returning();
    if (!business) throw new Error("Failed to create business");
    return business;
  }

  async updateBusiness(id: string, data: Partial<InsertBusiness>): Promise<Business | undefined> {
    const [business] = await db.update(businesses).set({ ...data, lastUpdated: new Date() }).where(eq(businesses.id, id)).returning();
    return business;
  }

  async deleteBusiness(id: string): Promise<void> {
    await db.delete(businesses).where(eq(businesses.id, id));
  }

  async updateBusinessStatus(id: string, status: "draft" | "pending" | "live" | "rejected" | "banned"): Promise<Business | undefined> {
    const [business] = await db.update(businesses).set({ status, lastUpdated: new Date() }).where(eq(businesses.id, id)).returning();
    return business;
  }

  async getPendingBusinesses(): Promise<Business[]> {
    return db.select().from(businesses).where(eq(businesses.status, "pending"));
  }

  async getEvents(): Promise<Event[]> {
    return db.select().from(events).orderBy(desc(events.createdAt));
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async getEventsByUserId(userId: string): Promise<Event[]> {
    return db.select().from(events).where(eq(events.userId, userId));
  }

  async createEvent(data: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(data).returning();
    if (!event) throw new Error("Failed to create event");
    return event;
  }

  async updateEvent(id: string, data: Partial<InsertEvent>): Promise<Event | undefined> {
    const [event] = await db.update(events).set(data).where(eq(events.id, id)).returning();
    return event;
  }

  async deleteEvent(id: string): Promise<void> {
    await db.delete(events).where(eq(events.id, id));
  }

  async updateEventStatus(id: string, status: "draft" | "pending" | "live" | "rejected" | "cancelled"): Promise<Event | undefined> {
    const [event] = await db.update(events).set({ status }).where(eq(events.id, id)).returning();
    return event;
  }

  async getPendingEvents(): Promise<Event[]> {
    return db.select().from(events).where(eq(events.status, "pending"));
  }

  async getLocations(): Promise<Location[]> {
    return db.select().from(locations).orderBy(desc(locations.createdAt));
  }

  async getLocation(id: string): Promise<Location | undefined> {
    const [location] = await db.select().from(locations).where(eq(locations.id, id));
    return location;
  }

  async createLocation(data: InsertLocation): Promise<Location> {
    const [location] = await db.insert(locations).values(data).returning();
    if (!location) throw new Error("Failed to create location");
    return location;
  }

  async updateLocation(id: string, data: Partial<InsertLocation>): Promise<Location | undefined> {
    const [location] = await db.update(locations).set(data).where(eq(locations.id, id)).returning();
    return location;
  }

  async deleteLocation(id: string): Promise<void> {
    await db.delete(locations).where(eq(locations.id, id));
  }

  async getRoomRatings(roomId: string): Promise<RoomRating[]> {
    return db.select().from(roomRatings).where(eq(roomRatings.roomId, roomId));
  }

  async createRoomRating(data: InsertRoomRating): Promise<RoomRating> {
    const [rating] = await db.insert(roomRatings).values(data).returning();
    if (!rating) throw new Error("Failed to create rating");
    const allRatings = await this.getRoomRatings(data.roomId);
    const avg = (arr: number[]) => Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
    await this.updateRoom(data.roomId, {
      quietness: avg(allRatings.map((r) => r.quietness)),
      groupFriendly: avg(allRatings.map((r) => r.groupFriendly)),
      lighting: avg(allRatings.map((r) => r.lighting)),
    });
    return rating;
  }

  async getFavoriteRooms(userId: string): Promise<FavoriteRoom[]> {
    return db.select().from(favoriteRooms).where(eq(favoriteRooms.userId, userId));
  }

  async addFavoriteRoom(userId: string, roomId: string): Promise<FavoriteRoom> {
    const [fav] = await db.insert(favoriteRooms).values({ userId, roomId }).returning();
    if (!fav) throw new Error("Failed to add favorite");
    return fav;
  }

  async removeFavoriteRoom(userId: string, roomId: string): Promise<void> {
    await db.delete(favoriteRooms).where(and(eq(favoriteRooms.userId, userId), eq(favoriteRooms.roomId, roomId)));
  }

  async getFavoriteBusinesses(userId: string): Promise<FavoriteBusiness[]> {
    return db.select().from(favoriteBusinesses).where(eq(favoriteBusinesses.userId, userId));
  }

  async addFavoriteBusiness(userId: string, businessId: string): Promise<FavoriteBusiness> {
    const [fav] = await db.insert(favoriteBusinesses).values({ userId, businessId }).returning();
    if (!fav) throw new Error("Failed to add favorite");
    return fav;
  }

  async removeFavoriteBusiness(userId: string, businessId: string): Promise<void> {
    await db.delete(favoriteBusinesses).where(and(eq(favoriteBusinesses.userId, userId), eq(favoriteBusinesses.businessId, businessId)));
  }

  async getFavoriteEvents(userId: string): Promise<FavoriteEvent[]> {
    return db.select().from(favoriteEvents).where(eq(favoriteEvents.userId, userId));
  }

  async addFavoriteEvent(userId: string, eventId: string): Promise<FavoriteEvent> {
    const [fav] = await db.insert(favoriteEvents).values({ userId, eventId }).returning();
    if (!fav) throw new Error("Failed to add favorite");
    return fav;
  }

  async removeFavoriteEvent(userId: string, eventId: string): Promise<void> {
    await db.delete(favoriteEvents).where(and(eq(favoriteEvents.userId, userId), eq(favoriteEvents.eventId, eventId)));
  }

  async getEventAttendees(eventId: string): Promise<EventAttendee[]> {
    return db.select().from(eventAttendees).where(eq(eventAttendees.eventId, eventId));
  }

  async registerForEvent(userId: string, eventId: string): Promise<EventAttendee> {
    const [attendee] = await db.insert(eventAttendees).values({ userId, eventId }).returning();
    if (!attendee) throw new Error("Failed to register");
    const [evt] = await db.select().from(events).where(eq(events.id, eventId));
    if (evt) {
      await db.update(events).set({ attendees: (evt.attendees || 0) + 1 }).where(eq(events.id, eventId));
    }
    return attendee;
  }

  async unregisterFromEvent(userId: string, eventId: string): Promise<void> {
    await db.delete(eventAttendees).where(and(eq(eventAttendees.userId, userId), eq(eventAttendees.eventId, eventId)));
    const [evt] = await db.select().from(events).where(eq(events.id, eventId));
    if (evt && evt.attendees > 0) {
      await db.update(events).set({ attendees: evt.attendees - 1 }).where(eq(events.id, eventId));
    }
  }

  async isRegisteredForEvent(userId: string, eventId: string): Promise<boolean> {
    const [reg] = await db.select().from(eventAttendees).where(and(eq(eventAttendees.userId, userId), eq(eventAttendees.eventId, eventId)));
    return !!reg;
  }

  async getVisitedItems(userId: string, itemType?: string): Promise<VisitedItem[]> {
    if (itemType) {
      return db.select().from(visitedItems)
        .where(and(eq(visitedItems.userId, userId), eq(visitedItems.itemType, itemType)))
        .orderBy(desc(visitedItems.visitedAt));
    }
    return db.select().from(visitedItems).where(eq(visitedItems.userId, userId)).orderBy(desc(visitedItems.visitedAt));
  }

  async addVisitedItem(data: InsertVisitedItem): Promise<VisitedItem> {
    const [item] = await db.insert(visitedItems).values(data).returning();
    if (!item) throw new Error("Failed to add visited item");
    return item;
  }

  async getProductsByBusiness(businessId: string): Promise<Product[]> {
    return db.select().from(products).where(eq(products.businessId, businessId));
  }

  async createProduct(data: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(data).returning();
    if (!product) throw new Error("Failed to create product");
    return product;
  }

  async updateProduct(id: string, data: Partial<InsertProduct>): Promise<Product | undefined> {
    const [product] = await db.update(products).set(data).where(eq(products.id, id)).returning();
    return product;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async getGalleryByBusiness(businessId: string): Promise<BusinessGallery[]> {
    return db.select().from(businessGallery).where(eq(businessGallery.businessId, businessId));
  }

  async addGalleryImage(data: InsertBusinessGallery): Promise<BusinessGallery> {
    const [img] = await db.insert(businessGallery).values(data).returning();
    if (!img) throw new Error("Failed to add gallery image");
    return img;
  }

  async deleteGalleryImage(id: string): Promise<void> {
    await db.delete(businessGallery).where(eq(businessGallery.id, id));
  }

  async getDashboardStats(): Promise<{
    totalRooms: number;
    freeRooms: number;
    occupiedRooms: number;
    unknownRooms: number;
    totalBusinesses: number;
    liveBusinesses: number;
    pendingBusinesses: number;
    totalEvents: number;
    liveEvents: number;
    pendingEvents: number;
    totalLocations: number;
  }> {
    const [allRooms, allBusinesses, allEvents, allLocations] = await Promise.all([
      this.getRooms(),
      this.getBusinesses(),
      this.getEvents(),
      this.getLocations(),
    ]);
    return {
      totalRooms: allRooms.length,
      freeRooms: allRooms.filter((r) => r.status === "free").length,
      occupiedRooms: allRooms.filter((r) => r.status === "occupied").length,
      unknownRooms: allRooms.filter((r) => r.status === "unknown").length,
      totalBusinesses: allBusinesses.length,
      liveBusinesses: allBusinesses.filter((b) => b.status === "live").length,
      pendingBusinesses: allBusinesses.filter((b) => b.status === "pending").length,
      totalEvents: allEvents.length,
      liveEvents: allEvents.filter((e) => e.status === "live").length,
      pendingEvents: allEvents.filter((e) => e.status === "pending").length,
      totalLocations: allLocations.length,
    };
  }
}

export const storage = new DatabaseStorage();
