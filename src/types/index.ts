export interface ApiResponse<T = any> {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface User {
  id: string;
  email: string;
  fullname: string;
  avatarUrl?: string;
  isEmailVerified: boolean;
  roleId: string;
  role?: Role;
  failedLoginCount?: number;
  lockedUntil?: string | null;
  status?: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
  userType?: 'LOCAL' | 'GOOGLE';
  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: string;
  name: string;
  isActive?: boolean;
  permissions?: Permission[];
  templates?: { template: Template }[];
  createdAt: string;
  updatedAt: string;
}

export interface Permission {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Template {
  id: string;
  slug: string;
  name: string;
  category?: string | null;
  description?: string | null;
  /** Frontend renderer key, e.g. "RealEstateTemplate". */
  componentKey: string;
  thumbnailUrl?: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface MyTemplates {
  role: string;
  templates: Template[];
  selectedTemplateId: string | null;
}

export interface SharingContent {
  id: string;
  userId: string;
  user?: { id: string; fullname: string; email: string };
  url: string;
  itemName: string;
  icon: string;
  createdBy?: string;
  creator?: { id: string; fullname: string; email: string };
  createdAt: string;
  updatedAt: string;
}

export type LandingModuleType = "text" | "list" | "tags" | "quote" | "link";

export interface AboutField {
  id: string;
  title?: string | null;
  value: string;
  type?: LandingModuleType | string;
  url?: string | null;
  sortOrder?: number;
}

export interface About {
  id: string;
  userId: string;
  bio?: string | null;
  fields: AboutField[];
  createdAt?: string;
  updatedAt?: string;
}

export interface History {
  id: string;
  userId: string;
  action: string;
  entityType?: string;
  entityId?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
  user?: {
    id: string;
    fullname: string;
    email: string;
  };
}

export interface DashboardStats {
  totalUsers: number;
  totalRoles: number;
  totalPermissions: number;
  totalSharingContent: number;
  totalHistories: number;
  userTypeStats?: {
    LOCAL: number;
    GOOGLE: number;
  };
  usersByRole?: {
    role: string;
    count: number;
  }[];
}

export interface RequestCounts {
  today: number;
  month: number;
  year: number;
}

export interface UserPermissions {
  user: User & { createdBy?: string | null };
  role: string;
  rolePermissions: string[];
  directPermissions: string[];
  mergedPermissions: string[];
  needsUpgrade?: boolean;
}

export interface Folder {
  id: string;
  name: string;
  displayName: string;
  description?: string;
  isSystem: boolean;
  createdAt: string;
}

export interface UploadedFile {
  name: string;
  url: string;
  size: number;
  created_at: string;
  mimetype: string;
  type?: 'avatar' | 'photo';
  path?: string;
}

export interface QRCode {
  id: string;
  userId: string;
  name: string;
  url: string;
  createdAt: string;
}

export interface Translation {
  id: string;
  userId: string;
  sourceText: string;
  translatedText: string;
  /** Pronunciation guide (pinyin / romaji / respelling). Null if none was produced. */
  romanization?: string | null;
  sourceLang: string;
  targetLang: string;
  createdAt: string;
  user?: { id: string; fullname: string; email: string };
}

/** One line in a learning box that has been opened to the public. */
export interface SharedSentence {
  id: string;
  sourceText: string;
  translatedText: string;
  romanization?: string | null;
  /** True when written by the box owner, false for a visitor's contribution. */
  isOwner: boolean;
  createdAt: string;
}

export interface SharedBoxMeta {
  inputLang: string;
  outputLang: string;
  sentences: SharedSentence[];
}

/** A box the signed-in user owns. */
export interface SharedBox {
  id: string;
  token: string;
  inputLang: string;
  outputLang: string;
  isActive: boolean;
  createdAt: string;
  _count?: { sentences: number };
}

export interface SuspiciousAlert {
  type: 'brute_force_ip' | 'brute_force_account' | 'high_failure_rate' | 'permission_change' | 'deletion';
  severity: 'high' | 'medium' | 'low';
  message: string;
  count?: number;
  ip?: string;
  email?: string;
  user?: { id: string; fullname: string; email: string };
  timestamp: string;
}

export interface SuspiciousActivity {
  alerts: SuspiciousAlert[];
  summary: {
    failedLoginsLastHour: number;
    successfulLoginsLastHour: number;
    alertsCount: number;
  };
}

export interface Plan {
  id: string;
  name: string;
  displayName: string;
  description?: string;
  features?: string[];
  price: number;
  currency: string;
  durationDays: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  planId?: string;
  plan?: Plan;
  status: 'TRIAL' | 'ACTIVE' | 'PAST_DUE' | 'GRACE_PERIOD' | 'EXPIRED' | 'CANCELLED';
  startDate: string;
  endDate: string;
  cancelledAt?: string | null;
  isCurrent: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserSubscription extends Subscription {
  user?: { id: string; email: string; fullname: string; avatarUrl?: string; status: string };
}

export interface Payment {
  id: string;
  userId: string;
  user?: { id: string; fullname: string; email: string; avatarUrl?: string };
  planId?: string;
  plan?: Plan;
  subscriptionId?: string;
  subscription?: Subscription;
  amount: number;
  currency: string;
  paypalOrderId?: string;
  paypalPayerId?: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  durationDays: number;
  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentStatus {
  isActive: boolean;
  status: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
  expiresAt: string | null;
  daysRemaining: number;
  currentSubscription: {
    plan: Plan;
    status: string;
    endDate: string;
  } | null;
  subscriptionHistory: Array<{
    plan: Plan;
    status: string;
    startDate: string;
    endDate: string;
    isCurrent: boolean;
  }>;
  hasUsedFreeTrial: boolean;
  lastPayment: Payment | null;
}

export type NotificationAudience = "ALL" | "ROLE" | "USER";

export interface UserNotification {
  id: string;
  notificationId: string;
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}

export interface MyNotifications {
  items: UserNotification[];
  unreadCount: number;
}

export interface SentNotification {
  id: string;
  title: string;
  body: string;
  audienceType: NotificationAudience;
  role?: { id: string; name: string } | null;
  targetUser?: { id: string; fullname: string; email: string } | null;
  sendEmail: boolean;
  skippedCount: number;
  createdBy?: { id: string; fullname: string } | null;
  createdAt: string;
  recipientCount: number;
  readCount: number;
  emailCount: number;
}
