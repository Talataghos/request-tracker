
function confirmRequest(event) {
  if (event) event.preventDefault();
  const title = document.getElementById("title").value;
  const category = document.getElementById("category").value;
  const description = document.getElementById("description").value.replace(/\n/g, " ");

  fetch("http://localhost:8080/requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, category, description })
  }).then(() => {
    alert("تم إرسال طلبك وحفظه بنجاح!");
    window.location.href = "my-requests.html";
  });
}

const tableBody = document.getElementById("requests-body");
if (tableBody) {
  fetch("http://localhost:8080/requests").then(r => r.json()).then(data => {
    data.forEach(req => {
      tableBody.innerHTML += `<tr><td>#${req.id}</td><td><a href="request-detailes.html?id=${req.id}" style="color:#14452f; font-weight:bold;">${req.title}</a></td><td>${req.status}</td></tr>`;
    });
  });
}

let allDashboardRequests = [];
const dashboardBody = document.getElementById("dashboard-body");
function renderDashboard(list) {
  if (!dashboardBody) return;
  dashboardBody.innerHTML = "";
  list.forEach(req => {
    dashboardBody.innerHTML += `<tr><td>#${req.id}</td><td><a href="request-detailes.html?id=${req.id}" style="color:#14452f; font-weight:bold;">${req.title}</a></td><td>${req.status}</td><td><button style="width:auto; background:#28a745; padding:5px 10px;" onclick="changeStatus(${req.id}, 'مقبول')">قبول</button> <button style="width:auto; background:#dc3545; padding:5px 10px;" onclick="changeStatus(${req.id}, 'مرفوض')">رفض</button></td></tr>`;
  });
}
function filterDashboard() {
  const s = document.getElementById("status-filter").value;
  renderDashboard(s === "all" ? allDashboardRequests : allDashboardRequests.filter(r => r.status === s));
}

if (dashboardBody) {
  fetch("http://localhost:8080/requests").then(r => r.json()).then(data => {
    allDashboardRequests = data;
    renderDashboard(allDashboardRequests);
  });
}

function changeStatus(id, newStatus) {
  fetch("http://localhost:8080/update-status", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: id, status: newStatus })
  }).then(() => location.reload());
}

const detailsBox = document.getElementById("request-details-box");
if (detailsBox) {
  const reqId = parseInt(new URLSearchParams(window.location.search).get("id"));
  fetch("http://localhost:8080/requests").then(r => r.json()).then(data => {
    const req = data.find(r => r.id === reqId);
    if (req) {
      const steps = req.history.split(" | ").map(s => `<li style="margin-bottom:8px;">${s}</li>`).join("");
      detailsBox.innerHTML = `
        <p><strong>رقم المعاملة:</strong> #${req.id}</p>
        <p><strong>موضوع الطلب:</strong> ${req.title}</p>
        <p><strong>التصنيف:</strong> ${req.category}</p>
        <p><strong>تاريخ التقديم:</strong> ${req.date}</p>
        <p><strong>الوصف التفصيلي:</strong> ${req.description}</p>
        <p><strong>الحالة الحالية:</strong> <span style="background:#eef2f0; padding:4px 10px; border-radius:5px; color:#14452f; font-weight:bold;">${req.status}</span></p>
        <hr style="border:0; border-top:1px solid #ddd; margin:15px 0;">
        <h3 style="color:#14452f; margin-bottom:10px;">سجل متابعة وتغيّر حالة الطلب:</h3>
        <ul style="background:#f8faf9; padding:15px 30px; border-radius:8px; border-right:4px solid #c5a059;">${steps}</ul>
      `;
    }
  });
}
function handleLogin(event) {
  if (event) event.preventDefault();
  const email = document.getElementById("email").value.toLowerCase();
  if (email.includes("admin") || email.includes("manager")) {
    localStorage.setItem("userRole", "admin");
    window.location.href = "admin.html";
  } else if (email.includes("emp") || email.includes("staff")) {
    localStorage.setItem("userRole", "staff");
    window.location.href = "dashboard.html";
  } else {
    localStorage.setItem("userRole", "user");
    window.location.href = "my-requests.html";
  }
}

const adminStats = document.getElementById("admin-stats");
const adminTable = document.getElementById("admin-table-body");
if (adminStats && adminTable) {
  fetch("http://localhost:8080/requests").then(r => r.json()).then(data => {
    const ok = data.filter(r => r.status === "مقبول").length;
    const wait = data.filter(r => r.status === "قيد المراجعة").length;
    adminStats.innerHTML = `<div style="background:#f4f7f5;padding:15px;border:1px solid #14452f;flex:1;"><strong>الكل:</strong> ${data.length}</div><div style="background:#f4f7f5;padding:15px;border:1px solid #28a745;flex:1;"><strong>المقبولة:</strong> ${ok}</div><div style="background:#f4f7f5;padding:15px;border:1px solid #c5a059;flex:1;"><strong>قيد المراجعة:</strong> ${wait}</div>`;
    data.forEach(req => { adminTable.innerHTML += `<tr><td>#${req.id}</td><td>${req.title}</td><td>${req.status}</td></tr>`; });
  });
}

const navBar = document.querySelector("nav");
if (localStorage.getItem("userRole") === "admin" && navBar && window.location.pathname.includes("dashboard.html")) {
  navBar.innerHTML += `<a href="admin.html">إحصائيات المدير</a>`;
}