import { firebaseConfig } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc, increment, collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const $ = id => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

if (firebaseConfig.apiKey.startsWith("PASTE")) {
  $("cs").textContent = "لم يتم ضبط Firebase بعد: عدّل ملف firebase-config.js";
  $("cb").disabled = true;
} else {
  const db = getFirestore(initializeApp(firebaseConfig));

  // عداد الزوار: يُحسب المتصفح مرة واحدة فقط لكل 24 ساعة
  (async () => {
    const ref = doc(db, "stats", "visits");
    try {
      const last = parseInt(store.get("lastVisitCount") || "0", 10);
      if (Date.now() - last > 864e5) {
        await setDoc(ref, { count: increment(1) }, { merge: true });
        store.set("lastVisitCount", String(Date.now()));
      }
      const snap = await getDoc(ref);
      $("vc").textContent = snap.exists() ? snap.data().count.toLocaleString("ar-DZ-u-nu-latn") : "--";
    } catch (e) { $("vc").textContent = "--"; }
  })();

  // عرض التعليقات مباشرة (آخر 50)
  const list = $("cl");
  onSnapshot(query(collection(db, "comments"), orderBy("ts", "desc"), limit(50)), snap => {
    list.textContent = "";
    if (snap.empty) {
      const p = document.createElement("p");
      p.className = "empty";
      p.textContent = "لا توجد تعليقات بعد. كن أول من يعلّق.";
      list.appendChild(p);
      return;
    }
    snap.forEach(d => {
      const c = d.data(), el = document.createElement("div");
      el.className = "ci";
      const h = document.createElement("div"); h.className = "h";
      const b = document.createElement("b"); b.textContent = c.name || "زائر";
      const t = document.createElement("span");
      t.textContent = c.ts ? c.ts.toDate().toLocaleDateString("ar-DZ-u-nu-latn") : "";
      h.append(b, t);
      const p = document.createElement("p"); p.textContent = c.text;
      el.append(h, p);
      list.appendChild(el);
    });
  }, () => { $("cs").textContent = "تعذّر تحميل التعليقات"; });

  // إرسال تعليق
  $("cb").addEventListener("click", async () => {
    const st = $("cs"), text = $("ct").value.trim(), name = $("cn").value.trim() || "زائر";
    if ($("chp").value) return; // فخ للروبوتات
    if (text.length < 2) { st.className = "m no"; st.textContent = "اكتب تعليقاً أطول"; return; }
    if (Date.now() - parseInt(store.get("lastComment") || "0", 10) < 30000) {
      st.className = "m no"; st.textContent = "انتظر نصف دقيقة قبل تعليق آخر"; return;
    }
    $("cb").disabled = true;
    try {
      await addDoc(collection(db, "comments"), { name: name.slice(0, 30), text: text.slice(0, 500), ts: serverTimestamp() });
      store.set("lastComment", String(Date.now()));
      $("ct").value = "";
      st.className = "m ok"; st.textContent = "تم نشر تعليقك";
    } catch (e) { st.className = "m no"; st.textContent = "تعذّر الإرسال، حاول لاحقاً"; }
    $("cb").disabled = false;
  });
}
