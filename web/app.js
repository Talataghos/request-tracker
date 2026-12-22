// إرسال طلب جديد إلى سيرفر Java
function confirmRequest(event) {
  if (event) event.preventDefault();
  const titleInput = document.getElementById("title");
  if (!titleInput) return;

  fetch("http://localhost:8080/requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: titleInput.value })
  }).then(() => {
    alert("تم إرسال طلبك وحفظه في السيرفر بنجاح!");
    window.location.href = "my-requests.html";
  });
}

// جلب الطلبات من سيرفر Java عند فتح صفحة طلباتي
const tableBody = document.getElementById("requests-body");
if (tableBody) {
  fetch("http://localhost:8080/requests")
    .then(response => response.json())
    .then(data => {
      data.forEach(req => {
        tableBody.innerHTML += `
          <tr>
            <td>#${req.id}</td>
            <td>${req.title}</td>
            <td>${req.status}</td>
          </tr>
        `;
      });
    });
}
// عرض الطلبات في لوحة الموظف مع أزرار القبول والرفض
const dashboardBody = document.getElementById("dashboard-body");
if (dashboardBody) {
  fetch("http://localhost:8080/requests")
    .then(response => response.json())
    .then(data => {
      data.forEach(req => {
        dashboardBody.innerHTML += `
          <tr>
            <td>#${req.id}</td>
            <td>${req.title}</td>
            <td>${req.status}</td>
            <td>
              <button style="width:auto; background:#28a745; padding:5px 10px;" onclick="changeStatus(${req.id}, 'مقبول')">قبول</button>
              <button style="width:auto; background:#dc3545; padding:5px 10px;" onclick="changeStatus(${req.id}, 'مرفوض')">رفض</button>
            </td>
          </tr>
        `;
      });
    });
}

// إرسال قرار الموظف للسيرفر وتحديث الصفحة
function changeStatus(id, newStatus) {
  fetch("http://localhost:8080/update-status", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: id, status: newStatus })
  }).then(() => {
    location.reload();
  });
}
// 1. توجيه المستخدم حسب نوع الحساب عند تسجيل الدخول
// 1. توجيه المستخدم وحفظ صلاحيته عند تسجيل الدخول
function handleLogin(event) {
  if (event) event.preventDefault();
  const email = document.getElementById("email").value.toLowerCase();

  if (email.includes("admin") || email.includes("manager")) {
    localStorage.setItem("userRole", "admin");
    window.location.href = "admin.html"; // دخول المدير
  } else if (email.includes("emp") || email.includes("staff")) {
    localStorage.setItem("userRole", "staff");
    window.location.href = "dashboard.html"; // دخول الموظف
  } else {
    localStorage.setItem("userRole", "user");
    window.location.href = "my-requests.html"; // دخول المواطن
  }
}
// 2. عرض الإحصائيات والجدول في صفحة المدير
const adminStats = document.getElementById("admin-stats");
const adminTable = document.getElementById("admin-table-body");
if (adminStats && adminTable) {
  fetch("http://localhost:8080/requests")
    .then(res => res.json())
    .then(data => {
      const total = data.length;
      const approved = data.filter(r => r.status === "مقبول").length;
      const pending = data.filter(r => r.status === "قيد المراجعة").length;

      adminStats.innerHTML = `
        <div style="background:#f4f7f5; padding:15px; border-radius:8px; border:1px solid #14452f; flex:1;">
          <strong>إجمالي الطلبات</strong><br><span style="font-size:22px; color:#14452f;">${total}</span>
        </div>
        <div style="background:#f4f7f5; padding:15px; border-radius:8px; border:1px solid #28a745; flex:1;">
          <strong>المقبولة</strong><br><span style="font-size:22px; color:#28a745;">${approved}</span>
        </div>
        <div style="background:#f4f7f5; padding:15px; border-radius:8px; border:1px solid #c5a059; flex:1;">
          <strong>قيد المراجعة</strong><br><span style="font-size:22px; color:#c5a059;">${pending}</span>
        </div>
      `;

      data.forEach(req => {
        adminTable.innerHTML += `<tr><td>#${req.id}</td><td>${req.title}</td><td>${req.status}</td></tr>`;
      });
    });
}
// إظهار رابط المدير داخل لوحة الموظف إذا كان الشخص المسجل هو المدير
const role = localStorage.getItem("userRole");
const navBar = document.querySelector("nav");
if (role === "admin" && navBar && window.location.pathname.includes("dashboard.html")) {
  navBar.innerHTML += `<a href="admin.html">إحصائيات المدير</a>`;
}