
/* =========================
   Core Domain
========================= */

export interface User {
  id: string;
  name: string;
  emailVerified: boolean;
  email: string;
  image: string | null;
  role: "TUTOR" | "STUDENT" | "ADMIN";
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;

  tutorProfile?: TutorProfile; // ✅ optional, role-gated
}

/* =========================
   Tutor Profile
========================= */

export interface TutorProfile {
  id: string;
  userId: string;
  bio: string;
  headline: string;
  hourlyRate: number;
  experience: number;
  ratings: number;
  reviewscount: number;

  tutorSubjects: TutorSubject[];
  availabilitySlots: AvailabilitySlot[];

  createdAt: string;
  updatedAt: string;
}

/* =========================
   Student Profile
========================= */

export interface StudentProfile {
  id: string;
  userId: string;

  bio?: string;
  createdAt: string;
  updatedAt: string;
}

/* =========================
   Subjects & Categories
========================= */

export interface Category {
  id: string;
  name: string;
  slug: string;
  subjects?: Subject[];
}

export interface Subject {
  id: string;
  name: string;
  slug: string;
  categoryId?: string;
  category?: Category;
}

export interface TutorSubject {
  id: string;
  tutorId: string;
  subjectId: string;
  subject: {
    id: string;
    name: string;
    slug: string;
  };
}

/* =========================
   Availability Slots
========================= */

export interface AvailabilitySlot {
  id: string;
  tutorId: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
}

/* =========================
   Booking
========================= */

export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED";

export interface Booking {
  id: string;

  tutorId: string;
  studentId: string;
  availableSlotId: string;

  status: BookingStatus;
  price: number;

  tutor?: {
    user: User;
    profile: TutorProfile;
  };

  student?: {
    user: {
      id: string;
      name: string;
      email: string;
      image?: string;
    };
  };

  availableSlot?: AvailabilitySlot;
  review?: Review;

  createdAt: string;
}

/* =========================
   Reviews
========================= */

export interface Review {
  id: string;
  bookingId: string;
  rating: number;
  comment?: string;
  createdAt?: string;
}

/* =========================
   Pagination
========================= */

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
