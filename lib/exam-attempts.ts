import { collection, doc, getDocs, setDoc } from "firebase/firestore";
import { getFirebaseFirestore } from "./firebase";
import type { ExamAttempt } from "../app/exam-progress";

export async function saveExamAttempt(uid: string, attempt: ExamAttempt) {
  const firestore = getFirebaseFirestore();
  if (!firestore) return;
  await setDoc(doc(firestore, "users", uid, "attempts", attempt.id), attempt);
}

export async function loadExamAttempts(uid: string): Promise<ExamAttempt[]> {
  const firestore = getFirebaseFirestore();
  if (!firestore) return [];
  const snapshot = await getDocs(collection(firestore, "users", uid, "attempts"));
  return snapshot.docs
    .map((item) => item.data() as ExamAttempt)
    .sort((left, right) => left.at - right.at);
}
