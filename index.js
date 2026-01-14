import { auth, db } from "./firebase.config.js";
import { onAuthStateChanged, signOut }
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Auth check
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "./html/login.html";
  } else {
    loadTasks(user.uid);
  }
});

// Add task
document.getElementById("addTaskBtn").addEventListener("click", async () => {
  const title = taskTitle.value;
  const desc = taskDesc.value;

  if (!title) return alert("Task title required");

  await addDoc(collection(db, "tasks"), {
    uid: auth.currentUser.uid,
    title,
    description: desc,
    createdAt: serverTimestamp()
  });

  taskTitle.value = "";
  taskDesc.value = "";
});

// Load tasks
function loadTasks(uid) {
  const q = query(collection(db, "tasks"), where("uid", "==", uid));

  onSnapshot(q, (snap) => {
    taskList.innerHTML = "";
    snap.forEach((d) => {
      const li = document.createElement("li");
      li.className = "list-group-item d-flex justify-content-between";
      li.innerHTML = `
        <span>${d.data().title}</span>
        <button class="btn btn-danger btn-sm">Delete</button>
      `;
      li.querySelector("button").onclick = () =>
        deleteDoc(doc(db, "tasks", d.id));
      taskList.appendChild(li);
    });
  });
}

// Logout
logoutBtn.onclick = () => {
  signOut(auth).then(() => {
    window.location.href = "./html/login.html";
  });
};

