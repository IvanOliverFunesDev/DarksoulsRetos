import { db } from "./firebaseInit.js";
import { collection, addDoc, getDocs, query, orderBy, doc, updateDoc, serverTimestamp, increment } from "firebase/firestore";

const IDEAS = collection(db, "ideas");

export async function listIdeas() {
const q = query(IDEAS, orderBy("votes", "desc"));
const snap = await getDocs(q);
return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

export async function createIdea(text) {
  const t = (text ?? '').toString().trim();
  if (!t) throw new Error('El texto está vacío');
  if (t.length > 200) throw new Error('Máximo 200 caracteres');
  const ref = await addDoc(IDEAS, {
    text: t,
    votes: 0,
    createdAt: serverTimestamp()
  });
  return ref.id;
}

export async function voteIdea(id) {
  const ref = doc(db, 'ideas', id);
  await updateDoc(ref, { votes: increment(1) });
  return true;
}