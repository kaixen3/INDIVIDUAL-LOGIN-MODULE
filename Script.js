/* ===================== Storage helpers ===================== */
const USERS_KEY = "grc_users";
const SESSION_KEY = "grc_current_user";

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function setSession(email) {
  localStorage.setItem(SESSION_KEY, email);
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function seedDemoAccount() {
  const users = getUsers();
  const alreadySeeded = users.some((u) => u.email === "Dolendofrancisivanb@gmail.com");
  if (!alreadySeeded) {
    users.push({
      name: "Dolendo,Francis Ivan B.",
      email: "Dolendofrancisivanb@gmail.com",
      password: "Week@123",
      position: "IT302",
      role: "SYSARCH Member",
    });
    saveUsers(users);
  }
}
seedDemoAccount();

function isStrongPassword(password) {
  return /^(?=.*[A-Z]).{8,}$/.test(password);
}
const PASSWORD_RULE_MESSAGE =
  "Password must be at least 8 characters and include at least one capital letter.";

function renderHomeDashboard(user) {
  document.getElementById("homeDashName").textContent = user.name;
  document.getElementById("homeDashPosition").textContent = user.position || "Student";
  document.getElementById("homeRowName").textContent = user.name;
  document.getElementById("homeRowPosition").textContent = user.position || "Student";
  document.getElementById("homeRowEmail").textContent = user.email;
  document.getElementById("homeRowRole").textContent = user.role || "Student";

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  document.getElementById("homeAvatar").textContent = initials;
}

function refreshLoggedInView() {
  const dash = document.getElementById("homeDashboard");
  const hero = document.querySelector(".hero");
  if (!dash || !hero) return; 

  const actions = document.querySelector(".page-actions");
  const email = localStorage.getItem(SESSION_KEY);
  const users = getUsers();
  const user = users.find((u) => u.email === email);

  if (user) {
    hero.style.display = "none";
    if (actions) actions.style.display = "none";
    dash.style.display = "flex";
    renderHomeDashboard(user);
  } else {
    hero.style.display = "";
    if (actions) actions.style.display = "";
    dash.style.display = "none";
  }
}

document.getElementById("homeLogoutBtn")?.addEventListener("click", () => {
  clearSession();
  refreshLoggedInView();
  showToast("You've been logged out.");
});

refreshLoggedInView();

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2400);
}

const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
if (navToggle) {
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
}

function setupDropdown(itemId, btnId) {
  const item = document.getElementById(itemId);
  const btn = document.getElementById(btnId);
  if (!item || !btn) return;

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = item.classList.contains("open");
    document.querySelectorAll(".nav-item.open").forEach((el) => el.classList.remove("open"));
    if (!isOpen) item.classList.add("open");
  });
}

setupDropdown("academicsItem", "academicsBtn");
setupDropdown("studentServicesItem", "studentServicesBtn");

document.addEventListener("click", () => {
  document.querySelectorAll(".nav-item.open").forEach((el) => el.classList.remove("open"));
});

document.querySelectorAll(".toggle-password").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-target");
    const input = document.getElementById(targetId);
    if (!input) return;

    const slash = btn.querySelector(".eye-slash");
    const isHidden = input.type === "password";

    input.type = isHidden ? "text" : "password";
    slash.style.display = isHidden ? "block" : "none";
    btn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  });
});

function evaluatePasswordRules(password) {
  return {
    length: password.length >= 8,
    capital: /[A-Z]/.test(password),
  };
}

document.querySelectorAll(".password-checklist").forEach((list) => {
  const inputId = list.getAttribute("data-for");
  const input = document.getElementById(inputId);
  if (!input) return;

  input.addEventListener("input", () => {
    const rules = evaluatePasswordRules(input.value);
    list.querySelectorAll("li").forEach((li) => {
      const rule = li.getAttribute("data-rule");
      li.classList.toggle("met", !!rules[rule]);
    });
  });
});

function openModal(id) {
  document.getElementById(id).classList.add("active");
}
function closeModal(id) {
  document.getElementById(id).classList.remove("active");
}

const loginOverlay = document.getElementById("loginOverlay");
const signupOverlay = document.getElementById("signupOverlay");
const forgotOverlay = document.getElementById("forgotOverlay");
const examOverlay = document.getElementById("examOverlay");

document.getElementById("openLoginBtn")?.addEventListener("click", () => openModal("loginOverlay"));
document.getElementById("closeLoginBtn")?.addEventListener("click", () => closeModal("loginOverlay"));
document.getElementById("closeSignupBtn")?.addEventListener("click", () => closeModal("signupOverlay"));
document.getElementById("closeForgotBtn")?.addEventListener("click", () => closeModal("forgotOverlay"));
document.getElementById("closeExamBtn")?.addEventListener("click", () => closeModal("examOverlay"));

document.getElementById("openExamBtn")?.addEventListener("click", () => {
  document.querySelectorAll(".nav-item.open").forEach((el) => el.classList.remove("open"));
  openModal("examOverlay");
});

document.getElementById("goToSignupBtn")?.addEventListener("click", () => {
  closeModal("loginOverlay");
  openModal("signupOverlay");
});

document.getElementById("goToLoginBtn")?.addEventListener("click", () => {
  closeModal("signupOverlay");
  openModal("loginOverlay");
});

document.getElementById("forgotPasswordBtn")?.addEventListener("click", () => {
  closeModal("loginOverlay");
  openModal("forgotOverlay");
});

[loginOverlay, signupOverlay, forgotOverlay, examOverlay].forEach((overlay) => {
  overlay?.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.classList.remove("active");
  });
});

/* ===================== Sign up ===================== */
document.getElementById("signupForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim().toLowerCase();
  const password = document.getElementById("signupPassword").value;
  const errorEl = document.getElementById("signupError");

  if (!name || !email || !password) {
    errorEl.textContent = "Please fill out all fields correctly.";
    errorEl.classList.add("show");
    return;
  }

  if (!isStrongPassword(password)) {
    errorEl.textContent = PASSWORD_RULE_MESSAGE;
    errorEl.classList.add("show");
    return;
  }

  const users = getUsers();
  if (users.some((u) => u.email === email)) {
    errorEl.textContent = "An account with that email already exists.";
    errorEl.classList.add("show");
    return;
  }

  users.push({
    name,
    email,
    password,
    position: "Student",
    role: "Student",
  });
  saveUsers(users);
  errorEl.classList.remove("show");

  setSession(email);
  closeModal("signupOverlay");
  refreshLoggedInView();
  showToast(`Welcome, ${name}!`);
  e.target.reset();
});

/* ===================== Log in ===================== */
document.getElementById("loginForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const errorEl = document.getElementById("loginError");

  const users = getUsers();
  const match = users.find((u) => u.email === email && u.password === password);

  if (!match) {
    errorEl.textContent = "Incorrect email or password.";
    errorEl.classList.add("show");
    return;
  }

  errorEl.classList.remove("show");
  setSession(email);
  closeModal("loginOverlay");
  refreshLoggedInView();
  showToast(`Welcome back, ${match.name}!`);
  e.target.reset();
});

/* ===================== Forgot password ===================== */
document.getElementById("forgotForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("forgotEmail").value.trim().toLowerCase();
  const currentPassword = document.getElementById("forgotCurrentPassword").value;
  const newPassword = document.getElementById("forgotNewPassword").value;
  const errorEl = document.getElementById("forgotError");

  const users = getUsers();
  const user = users.find((u) => u.email === email);

  if (!user) {
    errorEl.textContent = "No account found with that email.";
    errorEl.classList.add("show");
    return;
  }

  if (user.password !== currentPassword) {
    errorEl.textContent = "Current password is incorrect.";
    errorEl.classList.add("show");
    return;
  }

  if (!isStrongPassword(newPassword)) {
    errorEl.textContent = PASSWORD_RULE_MESSAGE;
    errorEl.classList.add("show");
    return;
  }

  user.password = newPassword;
  saveUsers(users);
  errorEl.classList.remove("show");

  closeModal("forgotOverlay");
  showToast("Password reset. You can log in now.");
  openModal("loginOverlay");
  e.target.reset();
});

/* ===================== Entrance exam application ===================== */
document.getElementById("examForm")?.addEventListener("submit", function (e) {
  e.preventDefault();
  closeModal("examOverlay");
  showToast("Application submitted! We'll email you the exam details.");
  this.reset();
});

/* ===================== Invisible reset-account button ===================== */
document.getElementById("resetAccountBtn")?.addEventListener("click", () => {
  localStorage.removeItem(USERS_KEY);
  clearSession();
  seedDemoAccount();
  showToast("Account data has been reset.");
});