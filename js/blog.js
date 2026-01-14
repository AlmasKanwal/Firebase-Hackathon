import {
  auth,
  db,
  collection,
  addDoc,
  serverTimestamp
} from "../firebase.config.js";

document.getElementById("blog-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  await addDoc(collection(db, "blogs"), {
    title: title.value,
    description: description.value,
    category: category.value,
    authorId: auth.currentUser.uid,
    createdAt: serverTimestamp()
  });

  alert("Blog Published");
});
