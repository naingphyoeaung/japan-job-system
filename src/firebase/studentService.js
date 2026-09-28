import { collection, getDocs } from "firebase/firestore";
import { db } from "./firebase";

export async function getStudentsFromFirebase() {
  const snapshot = await getDocs(
    collection(db, "students")
  );

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}