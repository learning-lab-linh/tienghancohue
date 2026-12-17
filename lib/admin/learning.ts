import "server-only";
import { adminDb } from "./server";
import { summarizeAttempts, type DateRange } from "./model";

export async function learningReport(range: DateRange) {
  const db = adminDb();
  const attempts = db.collectionGroup("attempts").where("at", ">=", range.from).where("at", "<", range.to);
  const remembered = db.collectionGroup("rememberedTerms").where("at", ">=", range.from).where("at", "<", range.to);
  const [snapshot, total, terms] = await Promise.all([attempts.orderBy("at", "desc").limit(10000).get(), attempts.count().get(), remembered.count().get()]);
  const summary = summarizeAttempts(snapshot.docs.map((d) => ({ ...d.data(), uid: d.ref.parent.parent?.id ?? "", id: d.id })));
  return { ...summary, total: total.data().count, remembered: terms.data().count, limited: total.data().count > snapshot.size,
    source: "Firestore", updatedAt: Date.now(), timeZone: "Asia/Seoul", range };
}
