import {
  db,
  collection,
  getDocs,
  query,
  orderBy
} from "../firebase.config.js";

const blogsDiv = document.getElementById("blogs");

const q = query(collection(db, "blogs"), orderBy("createdAt", "desc"));
const snapshot = await getDocs(q);

snapshot.forEach((doc) => {
  const b = doc.data();
  blogsDiv.innerHTML += `
    <div class="col-md-4">
      <div class="card p-3">
        <h5>${b.title}</h5>
        <p>${b.description}</p>
        <span class="badge bg-primary">${b.category}</span>
      </div>
    </div>
  `;
});
