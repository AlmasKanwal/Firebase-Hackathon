import { auth} from "./firebase.config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Signup Form
const btn = document.getElementById("btn2");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("pswd");

if (btn && document.title.includes("Signup")) {

  btn.addEventListener("click", () => {
    const email = emailInput.value;
    const password = passwordInput.value;

    if (!email || !password) {
      alert("required Email & password");
      return;
    }

    createUserWithEmailAndPassword(auth, email, password)
      .then(() => {
        alert("Signup successful");
        window.location.href = "./login.html";
      })
      .catch((error) => {
        alert(error.message);
      });
  });

}

// Login Form
if (btn && document.title.includes("Login")) {

  btn.addEventListener("click", () => {
    const email = emailInput.value;
    const password = passwordInput.value;

    signInWithEmailAndPassword(auth, email, password)
      .then(() => {
        alert("Login successful");
        window.location.href = "../index.html";
      })
      .catch((error) => {
        alert(error.message);
      });
  });

}

