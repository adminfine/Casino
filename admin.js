let adminKey = "";

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".brand-name").forEach(el => el.textContent = SITE_CONFIG.CASINO_NAME);
});

async function unlockAdmin() {
  adminKey = document.getElementById("adminKeyInput").value.trim();
  const res = await fetch("/api/admin/overview", {
    headers: { "x-admin-key": adminKey }
  });

  if (!res.ok) return alert("Invalid Admin Key");

  document.getElementById("adminGate").classList.add("hidden");
  document.getElementById("adminDashboard").classList.remove("hidden");
  renderAdminData(await res.json());
}

function renderAdminData(data) {
  const usersDiv = document.getElementById("adminUsersList");
  usersDiv.innerHTML = data.users.length ? data.users.map(u => `
    <div class="flex flex-wrap justify-between items-center bg-slate-800 p-3 rounded-lg">
      <div>
        <span class="font-semibold">@${u.username}</span>
        <span class="ml-3 text-emerald-400 text-sm">${u.balance} ${SITE_CONFIG.CURRENCY_SYMBOL}</span>
      </div>
      <div class="flex gap-2 mt-2 sm:mt-0">
        <button onclick="adjustBalance('${u.username}', 500)" class="bg-emerald-600 px-3 py-1 rounded text-xs font-bold">+500</button>
        <button onclick="adjustBalance('${u.username}', -500)" class="bg-rose-600 px-3 py-1 rounded text-xs font-bold">-500</button>
      </div>
    </div>
  `).join("") : `<p class="text-slate-400 text-sm">No players registered yet.</p>`;

  const gamesDiv = document.getElementById("adminGamesList");
  gamesDiv.innerHTML = data.games.map(g => `
    <div class="flex justify-between items-center bg-slate-800 p-3 rounded-lg">
      <span>${g.icon} <strong>${g.name}</strong></span>
      <button onclick="toggleGame('${g.id}')"
        class="px-3 py-1 rounded text-xs font-bold ${g.enabled ? "bg-emerald-600" : "bg-slate-600"}">
        ${g.enabled ? "Enabled" : "Disabled"}
      </button>
    </div>
  `).join("");
}

async function adjustBalance(username, amount) {
  const res = await fetch("/api/admin/balance", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
    body: JSON.stringify({ username, amount })
  });
  if (res.ok) renderAdminData(await res.json());
}

async function toggleGame(gameId) {
  const res = await fetch("/api/admin/toggle-game", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
    body: JSON.stringify({ gameId })
  });
  if (res.ok) renderAdminData(await res.json());
}
