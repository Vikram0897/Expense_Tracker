let currentUser = localStorage.getItem("currentUser");
let entries = [];

/* ----------- AUTH ----------- */

function showSignup() {
  loginBox.classList.add("hidden");
  signupBox.classList.remove("hidden");
}

function showLogin() {
  signupBox.classList.add("hidden");
  loginBox.classList.remove("hidden");
}

function signup() {
  const user = newUser.value;
  const pass = newPass.value;

  if (!user || !pass) return alert("Enter all fields");
  if (localStorage.getItem(user)) return alert("User already exists!");

  localStorage.setItem(user, pass);
  alert("Signup successful!");
  showLogin();
}

function login() {
  const u = loginUser.value;
  const p = loginPass.value;

  if (localStorage.getItem(u) === p) {
    currentUser = u;
    localStorage.setItem("currentUser", u);
    loadEntries();
    loginBox.classList.add("hidden");
    dashboard.classList.remove("hidden");
  } else alert("Invalid login");
}

function logout() {
  localStorage.removeItem("currentUser");
  location.reload();
}

/* ----------- CATEGORY AI DETECTION ----------- */

function detectCategory(text) {
  text = text.toLowerCase();

  if (text.includes("uber") || text.includes("ride") || text.includes("fuel"))
    return "Travel";
  if (text.includes("pizza") || text.includes("food") || text.includes("burger"))
    return "Food";
  if (text.includes("bill") || text.includes("wifi") || text.includes("electric"))
    return "Bills";
  if (text.includes("salary") || text.includes("income"))
    return "Income";

  return "Other";
}

/* ----------- ADD ENTRY ----------- */

function addEntry() {
  const d = desc.value;
  const amt = Number(amount.value);

  if (!d || !amt) return alert("Enter all fields");

  const entry = {
    id: Date.now(),
    desc: d,
    amount: amt,
    category: detectCategory(d),
  };

  entries.push(entry);
  saveEntries();
  renderList();

  desc.value = "";
  amount.value = "";
}

/* ----------- SAVE / LOAD ----------- */

function saveEntries() {
  localStorage.setItem(currentUser + "_entries", JSON.stringify(entries));
}

function loadEntries() {
  entries = JSON.parse(localStorage.getItem(currentUser + "_entries")) || [];
  renderList();
}

/* ----------- DELETE ----------- */

function deleteEntry(id) {
  entries = entries.filter(e => e.id !== id);
  saveEntries();
  renderList();
}

/* ----------- EDIT ----------- */

function editEntry(id) {
  const entry = entries.find(e => e.id === id);

  const newDesc = prompt("Edit description:", entry.desc);
  const newAmount = prompt("Edit amount:", entry.amount);

  if (newDesc !== null && newAmount !== null) {
    entry.desc = newDesc;
    entry.amount = Number(newAmount);
    entry.category = detectCategory(newDesc);
    saveEntries();
    renderList();
  }
}

/* ----------- RENDER ----------- */

function renderList() {
  entryList.innerHTML = "";

  entries.forEach(e => {
    const li = document.createElement("li");
    li.classList.add(e.amount < 0 ? "expense" : "income");

    li.innerHTML = `
      <span>${e.desc} (${e.category}) - ₹${e.amount}</span>
      <div class="entry-btns">
        <button class="edit-btn" onclick="editEntry(${e.id})">Edit</button>
        <button class="delete-btn" onclick="deleteEntry(${e.id})">Delete</button>
      </div>
    `;

    entryList.appendChild(li);
  });

  updateBalance();
  updateSummary();
}

/* ----------- BALANCE ----------- */

function updateBalance() {
  const total = entries.reduce((sum, e) => sum + e.amount, 0);
  balance.innerText = "₹" + total;
}

/* ----------- SUMMARY ----------- */

function updateSummary() {
  const summary = {};
  summaryList.innerHTML = "";

  entries.forEach(e => {
    summary[e.category] = (summary[e.category] || 0) + e.amount;
  });

  Object.keys(summary).forEach(cat => {
    const li = document.createElement("li");
    li.textContent = `${cat}: ₹${summary[cat]}`;
    summaryList.appendChild(li);
  });
}
