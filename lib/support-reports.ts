import type { User } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { getFirebaseFirestore } from "./firebase";
import { supportMessageMaxLength } from "./support-message";

export type SupportCategory = "support" | "bug" | "suggestion";
export type SupportStatus = "new" | "reviewed";
export type SupportInboxCategoryFilter = "all" | SupportCategory;
export type SupportInboxStatusFilter = "all" | SupportStatus;

export const supportInboxLimit = 200;

export type SupportInboxItem = {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  category: SupportCategory;
  message: string;
  pagePath: string;
  status: SupportStatus;
  createdAt: number;
};

const supportCategories: SupportCategory[] = ["support", "bug", "suggestion"];
const supportStatuses: SupportStatus[] = ["new", "reviewed"];

function isSupportCategory(value: unknown): value is SupportCategory {
  return typeof value === "string" && supportCategories.includes(value as SupportCategory);
}

function isSupportStatus(value: unknown): value is SupportStatus {
  return typeof value === "string" && supportStatuses.includes(value as SupportStatus);
}

function createdAtMillis(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) return value;
  if (value instanceof Date) {
    const millis = value.getTime();
    return Number.isFinite(millis) && millis > 0 ? millis : undefined;
  }
  if (value && typeof value === "object") {
    if ("toMillis" in value && typeof value.toMillis === "function") {
      const millis = Number(value.toMillis());
      return Number.isFinite(millis) && millis > 0 ? millis : undefined;
    }
    if ("seconds" in value) {
      const millis = Number(value.seconds) * 1000;
      return Number.isFinite(millis) && millis > 0 ? millis : undefined;
    }
  }
  return undefined;
}

export function parseSupportReport(id: string, data: Record<string, unknown>): SupportInboxItem | undefined {
  const createdAt = createdAtMillis(data.createdAt);
  if (
    !id
    || typeof data.uid !== "string"
    || typeof data.email !== "string"
    || typeof data.displayName !== "string"
    || !isSupportCategory(data.category)
    || typeof data.message !== "string"
    || typeof data.pagePath !== "string"
    || !isSupportStatus(data.status)
    || createdAt === undefined
  ) {
    return undefined;
  }

  return {
    id,
    uid: data.uid,
    email: data.email,
    displayName: data.displayName,
    category: data.category,
    message: data.message,
    pagePath: data.pagePath,
    status: data.status,
    createdAt,
  };
}

export function filterSupportInbox(
  items: SupportInboxItem[],
  category: SupportInboxCategoryFilter,
  status: SupportInboxStatusFilter,
) {
  return items.filter((item) =>
    (category === "all" || item.category === category)
    && (status === "all" || item.status === status)
  );
}

export function supportCategoryLabel(category: SupportCategory) {
  if (category === "bug") return "Báo lỗi";
  if (category === "suggestion") return "Góp ý";
  return "Hỗ trợ";
}

export function buildSupportReport(
  user: Pick<User, "uid" | "email" | "displayName">,
  category: SupportCategory,
  message: string,
  pagePath: string,
) {
  return {
    uid: user.uid,
    email: (user.email ?? "").slice(0, 320),
    displayName: (user.displayName ?? "").slice(0, 120),
    category,
    message: message.trim().slice(0, supportMessageMaxLength),
    pagePath: pagePath.slice(0, 500),
    status: "new" as const,
    createdAt: serverTimestamp(),
  };
}

export async function submitSupportReport(
  user: Pick<User, "uid" | "email" | "displayName">,
  category: SupportCategory,
  message: string,
  pagePath: string,
) {
  const firestore = getFirebaseFirestore();
  if (!firestore) throw new Error("Firebase chưa cấu hình");

  await addDoc(collection(firestore, "supportMessages"), buildSupportReport(user, category, message, pagePath));
}

export async function loadSupportReports() {
  const firestore = getFirebaseFirestore();
  if (!firestore) throw new Error("Firebase chưa cấu hình");

  const snapshot = await getDocs(
    query(
      collection(firestore, "supportMessages"),
      orderBy("createdAt", "desc"),
      limit(supportInboxLimit),
    ),
  );

  return snapshot.docs.flatMap((docSnap) => {
    const parsed = parseSupportReport(docSnap.id, docSnap.data() as Record<string, unknown>);
    return parsed ? [parsed] : [];
  });
}

export async function updateSupportReportStatus(id: string, status: SupportStatus) {
  const firestore = getFirebaseFirestore();
  if (!firestore) throw new Error("Firebase chưa cấu hình");
  await updateDoc(doc(firestore, "supportMessages", id), { status });
}
