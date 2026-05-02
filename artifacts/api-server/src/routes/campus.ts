import { Router } from "express";
import type { Request, Response } from "express";
import passport from "passport";
import { storage } from "../storage";
import { hashPassword } from "../auth";
import {
  signupSchema, insertRoomSchema, insertBusinessSchema, insertEventSchema,
  insertLocationSchema, insertRoomRatingSchema, insertProductSchema, insertBusinessGallerySchema,
} from "@workspace/db";

const router = Router();

function requireAuth(req: Request, res: Response, next: () => void) {
  if (!req.isAuthenticated() || !req.user) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }
  next();
}

function requireAdmin(req: Request, res: Response, next: () => void) {
  if (!req.isAuthenticated() || !req.user) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }
  if (req.user.role !== "admin") {
    res.status(403).json({ message: "Admin access required" });
    return;
  }
  next();
}

// ---- AUTH ROUTES ----
router.post("/auth/signup", async (req: Request, res: Response) => {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: parsed.error.errors[0]?.message || "Invalid data" });
      return;
    }
    const { email, password, firstName, lastName, role, profileImageUrl } = parsed.data;
    const existing = await storage.getUserByEmail(email);
    if (existing) {
      res.status(400).json({ message: "Email already in use" });
      return;
    }
    const hashedPassword = await hashPassword(password);
    const user = await storage.createUser({
      email,
      password: hashedPassword,
      firstName: firstName ?? null,
      lastName: lastName ?? null,
      role: role ?? "user",
      profileImageUrl: profileImageUrl ?? null,
    });
    req.login(user as Express.User, (err) => {
      if (err) {
        res.status(500).json({ message: "Login after signup failed" });
        return;
      }
      res.status(201).json(user);
    });
  } catch (err) {
    res.status(500).json({ message: "Signup failed" });
  }
});

router.post("/auth/login", (req: Request, res: Response, next: () => void) => {
  passport.authenticate("local", (err: Error | null, user: Express.User | false, info: { message: string } | undefined) => {
    if (err) { res.status(500).json({ message: "Login failed" }); return; }
    if (!user) { res.status(401).json({ message: info?.message || "Invalid credentials" }); return; }
    req.login(user, (loginErr) => {
      if (loginErr) { res.status(500).json({ message: "Login failed" }); return; }
      res.json(user);
    });
  })(req, res, next);
});

router.post("/auth/logout", (req: Request, res: Response) => {
  req.logout(() => {
    res.json({ message: "Logged out" });
  });
});

router.get("/auth/user", requireAuth, (req: Request, res: Response) => {
  res.json(req.user);
});

router.patch("/auth/user", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { firstName, lastName, profileImageUrl } = req.body;
    const updated = await storage.updateUser(userId, { firstName, lastName, profileImageUrl });
    if (!updated) { res.status(404).json({ message: "User not found" }); return; }
    req.login(updated as Express.User, (err) => {
      if (err) { res.status(500).json({ message: "Session update failed" }); return; }
      res.json(updated);
    });
  } catch {
    res.status(500).json({ message: "Failed to update profile" });
  }
});

router.delete("/auth/user", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    await storage.deleteUser(userId);
    req.logout(() => res.json({ message: "Account deleted" }));
  } catch {
    res.status(500).json({ message: "Failed to delete account" });
  }
});

// ---- DASHBOARD ----
router.get("/dashboard/stats", requireAuth, async (_req: Request, res: Response) => {
  try {
    const stats = await storage.getDashboardStats();
    res.json(stats);
  } catch {
    res.status(500).json({ message: "Failed to get stats" });
  }
});

// ---- ROOMS ----
router.get("/rooms", async (_req: Request, res: Response) => {
  const rooms = await storage.getRooms();
  res.json(rooms);
});

router.get("/rooms/:id", async (req: Request, res: Response) => {
  const room = await storage.getRoom(String(req.params.id));
  if (!room) { res.status(404).json({ message: "Room not found" }); return; }
  res.json(room);
});

router.post("/rooms", requireAuth, async (req: Request, res: Response) => {
  const parsed = insertRoomSchema.safeParse({ ...req.body, userId: req.user!.id });
  if (!parsed.success) { res.status(400).json({ message: parsed.error.errors[0]?.message }); return; }
  const room = await storage.createRoom(parsed.data);
  res.status(201).json(room);
});

router.put("/rooms/:id", requireAuth, async (req: Request, res: Response) => {
  const room = await storage.getRoom(String(req.params.id));
  if (!room) { res.status(404).json({ message: "Room not found" }); return; }
  if (req.user!.role !== "admin" && room.userId !== req.user!.id) {
    res.status(403).json({ message: "Forbidden" }); return;
  }
  const updated = await storage.updateRoom(String(req.params.id), req.body);
  res.json(updated);
});

router.patch("/rooms/:id/status", requireAuth, async (req: Request, res: Response) => {
  const { status } = req.body;
  const updated = await storage.updateRoom(String(req.params.id), { status });
  if (!updated) { res.status(404).json({ message: "Room not found" }); return; }
  res.json(updated);
});

router.delete("/rooms/:id", requireAdmin, async (req: Request, res: Response) => {
  await storage.deleteRoom(String(req.params.id));
  res.json({ message: "Deleted" });
});

// ---- ROOM RATINGS ----
router.post("/rooms/:id/ratings", requireAuth, async (req: Request, res: Response) => {
  const roomId = String(req.params.id);
  const parsed = insertRoomRatingSchema.safeParse({ ...req.body, roomId, userId: req.user!.id });
  if (!parsed.success) { res.status(400).json({ message: parsed.error.errors[0]?.message }); return; }
  const rating = await storage.createRoomRating(parsed.data);
  res.status(201).json(rating);
});

router.get("/rooms/:id/ratings", async (req: Request, res: Response) => {
  const ratings = await storage.getRoomRatings(String(req.params.id));
  res.json(ratings);
});

// ---- BUSINESSES ----
router.get("/businesses", async (_req: Request, res: Response) => {
  const businesses = await storage.getBusinesses();
  res.json(businesses);
});

router.get("/businesses/:id", async (req: Request, res: Response) => {
  const business = await storage.getBusiness(String(req.params.id));
  if (!business) { res.status(404).json({ message: "Business not found" }); return; }
  res.json(business);
});

router.get("/my-business", requireAuth, async (req: Request, res: Response) => {
  const businesses = await storage.getBusinessByUserId(req.user!.id);
  res.json(businesses);
});

router.post("/businesses", requireAuth, async (req: Request, res: Response) => {
  const parsed = insertBusinessSchema.safeParse({ ...req.body, userId: req.user!.id, status: "pending" });
  if (!parsed.success) { res.status(400).json({ message: parsed.error.errors[0]?.message }); return; }
  const business = await storage.createBusiness(parsed.data);
  res.status(201).json(business);
});

router.put("/businesses/:id", requireAuth, async (req: Request, res: Response) => {
  const business = await storage.getBusiness(String(req.params.id));
  if (!business) { res.status(404).json({ message: "Business not found" }); return; }
  if (req.user!.role !== "admin" && business.userId !== req.user!.id) {
    res.status(403).json({ message: "Forbidden" }); return;
  }
  const updated = await storage.updateBusiness(String(req.params.id), req.body);
  res.json(updated);
});

router.delete("/businesses/:id", requireAuth, async (req: Request, res: Response) => {
  const business = await storage.getBusiness(String(req.params.id));
  if (!business) { res.status(404).json({ message: "Business not found" }); return; }
  if (req.user!.role !== "admin" && business.userId !== req.user!.id) {
    res.status(403).json({ message: "Forbidden" }); return;
  }
  await storage.deleteBusiness(String(req.params.id));
  res.json({ message: "Deleted" });
});

router.patch("/businesses/:id/approve", requireAdmin, async (req: Request, res: Response) => {
  const updated = await storage.updateBusinessStatus(String(req.params.id), "live");
  if (!updated) { res.status(404).json({ message: "Business not found" }); return; }
  res.json(updated);
});

router.patch("/businesses/:id/reject", requireAdmin, async (req: Request, res: Response) => {
  const updated = await storage.updateBusinessStatus(String(req.params.id), "rejected");
  if (!updated) { res.status(404).json({ message: "Business not found" }); return; }
  res.json(updated);
});

// ---- PRODUCTS ----
router.get("/businesses/:id/products", async (req: Request, res: Response) => {
  const products = await storage.getProductsByBusiness(String(req.params.id));
  res.json(products);
});

router.post("/businesses/:id/products", requireAuth, async (req: Request, res: Response) => {
  const parsed = insertProductSchema.safeParse({ ...req.body, businessId: String(req.params.id) });
  if (!parsed.success) { res.status(400).json({ message: parsed.error.errors[0]?.message }); return; }
  const product = await storage.createProduct(parsed.data);
  res.status(201).json(product);
});

router.delete("/products/:id", requireAuth, async (req: Request, res: Response) => {
  await storage.deleteProduct(String(req.params.id));
  res.json({ message: "Deleted" });
});

// ---- GALLERY ----
router.get("/businesses/:id/gallery", async (req: Request, res: Response) => {
  const gallery = await storage.getGalleryByBusiness(String(req.params.id));
  res.json(gallery);
});

router.post("/businesses/:id/gallery", requireAuth, async (req: Request, res: Response) => {
  const parsed = insertBusinessGallerySchema.safeParse({ ...req.body, businessId: String(req.params.id) });
  if (!parsed.success) { res.status(400).json({ message: parsed.error.errors[0]?.message }); return; }
  const img = await storage.addGalleryImage(parsed.data);
  res.status(201).json(img);
});

router.delete("/gallery/:id", requireAuth, async (req: Request, res: Response) => {
  await storage.deleteGalleryImage(String(req.params.id));
  res.json({ message: "Deleted" });
});

// ---- EVENTS ----
router.get("/events", async (_req: Request, res: Response) => {
  const events = await storage.getEvents();
  res.json(events);
});

router.get("/events/:id", async (req: Request, res: Response) => {
  const event = await storage.getEvent(String(req.params.id));
  if (!event) { res.status(404).json({ message: "Event not found" }); return; }
  res.json(event);
});

router.get("/my-events", requireAuth, async (req: Request, res: Response) => {
  const events = await storage.getEventsByUserId(req.user!.id);
  res.json(events);
});

router.post("/events", requireAuth, async (req: Request, res: Response) => {
  const parsed = insertEventSchema.safeParse({ ...req.body, userId: req.user!.id, status: "pending" });
  if (!parsed.success) { res.status(400).json({ message: parsed.error.errors[0]?.message }); return; }
  const event = await storage.createEvent(parsed.data);
  res.status(201).json(event);
});

router.put("/events/:id", requireAuth, async (req: Request, res: Response) => {
  const event = await storage.getEvent(String(req.params.id));
  if (!event) { res.status(404).json({ message: "Event not found" }); return; }
  if (req.user!.role !== "admin" && event.userId !== req.user!.id) {
    res.status(403).json({ message: "Forbidden" }); return;
  }
  const updated = await storage.updateEvent(String(req.params.id), req.body);
  res.json(updated);
});

router.delete("/events/:id", requireAuth, async (req: Request, res: Response) => {
  const event = await storage.getEvent(String(req.params.id));
  if (!event) { res.status(404).json({ message: "Event not found" }); return; }
  if (req.user!.role !== "admin" && event.userId !== req.user!.id) {
    res.status(403).json({ message: "Forbidden" }); return;
  }
  await storage.deleteEvent(String(req.params.id));
  res.json({ message: "Deleted" });
});

router.patch("/events/:id/approve", requireAdmin, async (req: Request, res: Response) => {
  const updated = await storage.updateEventStatus(String(req.params.id), "live");
  if (!updated) { res.status(404).json({ message: "Event not found" }); return; }
  res.json(updated);
});

router.patch("/events/:id/reject", requireAdmin, async (req: Request, res: Response) => {
  const updated = await storage.updateEventStatus(String(req.params.id), "rejected");
  if (!updated) { res.status(404).json({ message: "Event not found" }); return; }
  res.json(updated);
});

router.post("/events/:id/register", requireAuth, async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const eventId = String(req.params.id);
  const alreadyRegistered = await storage.isRegisteredForEvent(userId, eventId);
  if (alreadyRegistered) { res.status(400).json({ message: "Already registered" }); return; }
  const attendee = await storage.registerForEvent(userId, eventId);
  res.status(201).json(attendee);
});

router.delete("/events/:id/register", requireAuth, async (req: Request, res: Response) => {
  await storage.unregisterFromEvent(req.user!.id, String(req.params.id));
  res.json({ message: "Unregistered" });
});

router.get("/events/:id/registered", requireAuth, async (req: Request, res: Response) => {
  const isRegistered = await storage.isRegisteredForEvent(req.user!.id, String(req.params.id));
  res.json({ registered: isRegistered });
});

// ---- LOCATIONS ----
router.get("/locations", async (_req: Request, res: Response) => {
  const locations = await storage.getLocations();
  res.json(locations);
});

router.get("/locations/:id", async (req: Request, res: Response) => {
  const location = await storage.getLocation(String(req.params.id));
  if (!location) { res.status(404).json({ message: "Location not found" }); return; }
  res.json(location);
});

router.post("/locations", requireAuth, async (req: Request, res: Response) => {
  const parsed = insertLocationSchema.safeParse({ ...req.body, userId: req.user!.id });
  if (!parsed.success) { res.status(400).json({ message: parsed.error.errors[0]?.message }); return; }
  const location = await storage.createLocation(parsed.data);
  res.status(201).json(location);
});

router.put("/locations/:id", requireAuth, async (req: Request, res: Response) => {
  const location = await storage.getLocation(String(req.params.id));
  if (!location) { res.status(404).json({ message: "Location not found" }); return; }
  if (req.user!.role !== "admin" && location.userId !== req.user!.id) {
    res.status(403).json({ message: "Forbidden" }); return;
  }
  const updated = await storage.updateLocation(String(req.params.id), req.body);
  res.json(updated);
});

router.delete("/locations/:id", requireAuth, async (req: Request, res: Response) => {
  const location = await storage.getLocation(String(req.params.id));
  if (!location) { res.status(404).json({ message: "Location not found" }); return; }
  if (req.user!.role !== "admin" && location.userId !== req.user!.id) {
    res.status(403).json({ message: "Forbidden" }); return;
  }
  await storage.deleteLocation(String(req.params.id));
  res.json({ message: "Deleted" });
});

// ---- FAVORITES ----
router.get("/favorites/rooms", requireAuth, async (req: Request, res: Response) => {
  const favs = await storage.getFavoriteRooms(req.user!.id);
  res.json(favs);
});

router.post("/favorites/rooms/:roomId", requireAuth, async (req: Request, res: Response) => {
  const fav = await storage.addFavoriteRoom(req.user!.id, String(req.params.roomId));
  res.status(201).json(fav);
});

router.delete("/favorites/rooms/:roomId", requireAuth, async (req: Request, res: Response) => {
  await storage.removeFavoriteRoom(req.user!.id, String(req.params.roomId));
  res.json({ message: "Removed" });
});

router.get("/favorites/businesses", requireAuth, async (req: Request, res: Response) => {
  const favs = await storage.getFavoriteBusinesses(req.user!.id);
  res.json(favs);
});

router.post("/favorites/businesses/:businessId", requireAuth, async (req: Request, res: Response) => {
  const fav = await storage.addFavoriteBusiness(req.user!.id, String(req.params.businessId));
  res.status(201).json(fav);
});

router.delete("/favorites/businesses/:businessId", requireAuth, async (req: Request, res: Response) => {
  await storage.removeFavoriteBusiness(req.user!.id, String(req.params.businessId));
  res.json({ message: "Removed" });
});

router.get("/favorites/events", requireAuth, async (req: Request, res: Response) => {
  const favs = await storage.getFavoriteEvents(req.user!.id);
  res.json(favs);
});

router.post("/favorites/events/:eventId", requireAuth, async (req: Request, res: Response) => {
  const fav = await storage.addFavoriteEvent(req.user!.id, String(req.params.eventId));
  res.status(201).json(fav);
});

router.delete("/favorites/events/:eventId", requireAuth, async (req: Request, res: Response) => {
  await storage.removeFavoriteEvent(req.user!.id, String(req.params.eventId));
  res.json({ message: "Removed" });
});

// ---- HISTORY ----
router.get("/history", requireAuth, async (req: Request, res: Response) => {
  const type = req.query.type as string | undefined;
  const items = await storage.getVisitedItems(req.user!.id, type);
  res.json(items);
});

router.post("/history", requireAuth, async (req: Request, res: Response) => {
  const { itemType, itemId } = req.body;
  if (!itemType || !itemId) { res.status(400).json({ message: "itemType and itemId required" }); return; }
  const item = await storage.addVisitedItem({ userId: req.user!.id, itemType, itemId });
  res.status(201).json(item);
});

// ---- ADMIN ----
router.get("/admin/pending-businesses", requireAdmin, async (_req: Request, res: Response) => {
  const businesses = await storage.getPendingBusinesses();
  res.json(businesses);
});

router.get("/admin/pending-events", requireAdmin, async (_req: Request, res: Response) => {
  const events = await storage.getPendingEvents();
  res.json(events);
});

export default router;
