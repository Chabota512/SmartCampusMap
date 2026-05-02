export type UserRole = "admin" | "business_owner" | "event_organizer" | "user";
export type BusinessStatus = "draft" | "pending" | "live" | "rejected" | "banned";
export type EventStatus = "draft" | "pending" | "live" | "rejected" | "cancelled";
export type RoomStatus = "free" | "occupied" | "unknown";
export type LocationType = "building" | "room" | "business";

export interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  role: UserRole;
  createdAt: string | Date | null;
  updatedAt: string | Date | null;
}

export interface Room {
  id: string;
  roomNumber: string;
  building: string;
  status: RoomStatus;
  distance: string | null;
  quietness: number;
  groupFriendly: number;
  lighting: number;
  userId: string | null;
  createdAt: string | Date;
}

export interface Business {
  id: string;
  name: string;
  category: string;
  hours: string;
  description: string | null;
  extendedDescription: string | null;
  distance: string | null;
  logo: string | null;
  coverImage: string | null;
  isOpen: boolean | null;
  status: BusinessStatus;
  userId: string | null;
  whatsapp: string | null;
  phone: string | null;
  locationName: string | null;
  latitude: string | null;
  longitude: string | null;
  isVerified: boolean | null;
  isVisible: boolean | null;
  lastUpdated: string | Date | null;
  createdAt: string | Date;
}

export interface Event {
  id: string;
  title: string;
  organizer: string;
  date: string;
  time: string;
  location: string;
  attendees: number;
  category: string;
  image: string | null;
  status: EventStatus;
  userId: string | null;
  createdAt: string | Date;
}

export interface Location {
  id: string;
  name: string;
  type: LocationType;
  latitude: string;
  longitude: string;
  status: RoomStatus | null;
  description: string | null;
  details: string | null;
  userId: string | null;
  createdAt: string | Date;
}

export interface RoomRating {
  id: string;
  roomId: string;
  userId: string | null;
  quietness: number;
  groupFriendly: number;
  lighting: number;
  createdAt: string | Date;
}

export interface FavoriteRoom {
  id: string;
  userId: string;
  roomId: string;
  createdAt: string | Date;
}

export interface FavoriteBusiness {
  id: string;
  userId: string;
  businessId: string;
  createdAt: string | Date;
}

export interface FavoriteEvent {
  id: string;
  userId: string;
  eventId: string;
  createdAt: string | Date;
}

export interface EventAttendee {
  id: string;
  userId: string;
  eventId: string;
  registeredAt: string | Date;
}

export interface VisitedItem {
  id: string;
  userId: string;
  itemType: string;
  itemId: string;
  visitedAt: string | Date;
}

export interface Product {
  id: string;
  businessId: string;
  name: string;
  description: string | null;
  category: string | null;
  price: string | null;
  images: string[] | null;
  createdAt: string | Date;
}

export interface BusinessGallery {
  id: string;
  businessId: string;
  imageUrl: string;
  caption: string | null;
  createdAt: string | Date;
}

export interface SignupData {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role?: UserRole;
  profileImageUrl?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface DashboardStats {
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
}
