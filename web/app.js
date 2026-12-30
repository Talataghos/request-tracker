// 1. دالة إرسال طلب جديد من صفحة تقديم الطلب إلى سيرفر Java
function confirmRequest(event) {
  if (event) event.preventDefault(); // منع تحديث الصفحة الافتراضي عند الإرسال
  const title = document.getElementById("title").value; // جلب عنوان الطلب
  const category = document.getElementById("category").value; // جلب التصنيف
  const description = document.getElementById("description").value.replace(/\n/g, " "); // جلب الوصف وتنظيف الأسطر
  const priority = document.getElementById("priority").value; //جلب الاولوية
  // إرسال البيانات للسيرفر عبر طلب POST بصيغة JSON
  fetch("http://localhost:8080/requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, category, description, priority })
  }).then(() => {
    alert("تم إرسال طلبك وحفظه بنجاح!");
    window.location.href = "my-requests.html"; // الانتقال لصفحة طلباتي
  });
}

// 2. جلب وعرض قائمة الطلبات في صفحة (طلباتي) للمستخدم
const tableBody = document.getElementById("requests-body");
if (tableBody) { // نتأكد أننا داخل صفحة طلباتي
  fetch("http://localhost:8080/requests").then(r => r.json()).then(data => {
    data.forEach(req => {
      // إضافة صف جديد في الجدول لكل طلب مع رابط لصفحة التفاصيل
      const delBtn = req.status === "قيد المراجعة" 
        ? `<button style="width:auto; background:#dc3545; padding:4px 10px;" onclick="deleteRequest(${req.id})">حذف</button>` 
        : "—";
      tableBody.innerHTML += `<tr><td>#${req.id}</td><td><a href="request-detailes.html?id=${req.id}" style="color:#14452f; font-weight:bold;">${req.title}</a></td><td>${req.status}</td><td>${delBtn}</td></tr>`;
    });
  });
}
// دالة إرسال أمر حذف الطلب للسيرفر بعد تأكيد المستخدم
function deleteRequest(id) {
  if (!confirm("هل أنت متأكد من حذف هذا الطلب؟")) return; // رسالة تأكيد قبل الحذف
  fetch("http://localhost:8080/delete-request", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: id })
  }).then(() => location.reload()); // تحديث الصفحة بعد الحذف
}
// 3. متغيرات ودوال عرض وفلترة الطلبات في (لوحة الموظف)
let allDashboardRequests = []; // مصفوفة لحفظ كل الطلبات لفلترتها لاحقاً
const dashboardBody = document.getElementById("dashboard-body");

// دالة ترسم صفوف الجدول في لوحة الموظف مع أزرار القبول والرفض
function renderDashboard(list) {
  if (!dashboardBody) return;
  dashboardBody.innerHTML = ""; // تفريغ الجدول قبل إعادة الرسم
  list.forEach(req => {
dashboardBody.innerHTML += `<tr><td>#${req.id}</td><td><a href="request-detailes.html?id=${req.id}" style="color:#14452f; font-weight:bold;">${req.title}</a></td><td>${req.priority === 'مستعجل' ? '<span style="color:#dc3545; font-weight:bold;">مستعجل</span>' :req.priority}</td><td>${req.status}</td><td><button style="width:auto; background:#28a745; padding:5px 10px;" onclick="changeStatus(${req.id}, 'مقبول')">قبول</button> <button style="width:auto; background:#dc3545; padding:5px 10px;" onclick="changeStatus(${req.id}, 'مرفوض')">رفض</button></td></tr>`;  });
}

// دالة تصفية الطلبات عند تغيير القائمة المنسدلة (الكل / مقبول / مرفوض / قيد المراجعة)
function filterDashboard() {
  const s = document.getElementById("status-filter").value;
  renderDashboard(s === "all" ? allDashboardRequests : allDashboardRequests.filter(r => r.status === s));
}

// جلب الطلبات من السيرفر عند فتح لوحة الموظف لأول مرة
if (dashboardBody) {
  fetch("http://localhost:8080/requests").then(r => r.json()).then(data => {
    allDashboardRequests = data;
    renderDashboard(allDashboardRequests);
  });
}
// 4. دالة إرسال قرار الموظف (قبول أو رفض) للسيرفر وتحديث الصفحة
function changeStatus(id, newStatus) {
  fetch("http://localhost:8080/update-status", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: id, status: newStatus })
  }).then(() => location.reload()); // إعادة تحميل الصفحة لعرض الحالة الجديدة
}

// 5. جلب وعرض التفاصيل الكاملة والسجل الزمني في صفحة (تفاصيل الطلب)
const detailsBox = document.getElementById("request-details-box");
if (detailsBox) {
  // قراءة رقم الطلب (id) من رابط الصفحة بالأعلى
  const reqId = parseInt(new URLSearchParams(window.location.search).get("id"));
  fetch("http://localhost:8080/requests").then(r => r.json()).then(data => {
    const req = data.find(r => r.id === reqId); // البحث عن الطلب المطابق للرقم
    if (req) {
      // تقسيم سجل الحركات إلى قائمة نقاط مرتبة
      const steps = req.history.split(" | ").map(s => `<li style="margin-bottom:8px;">${s}</li>`).join("");
      detailsBox.innerHTML = `
        <p><strong>رقم المعاملة:</strong> #${req.id}</p>
        <p><strong>موضوع الطلب:</strong> ${req.title}</p>
        <p><strong>الأولوية:</strong> ${req.priority}</p>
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

// 6. دالة تسجيل الدخول الذكي وتوجيه كل شخص حسب دوره (مدير / موظف / مواطن)
function handleLogin(event) {
  if (event) event.preventDefault();
  const email = document.getElementById("email").value.toLowerCase();
  if (email.includes("admin") || email.includes("manager")) {
    localStorage.setItem("userRole", "admin"); // حفظ دور المدير في ذاكرة المتصفح
    window.location.href = "admin.html";
  } else if (email.includes("emp") || email.includes("staff")) {
    localStorage.setItem("userRole", "staff"); // حفظ دور الموظف
    window.location.href = "dashboard.html";
  } else {
    localStorage.setItem("userRole", "user"); // حفظ دور المواطن
    window.location.href = "my-requests.html";
  }
}

// 7. حساب وعرض الإحصائيات والجدول الكامل في (لوحة المدير العام)
const adminStats = document.getElementById("admin-stats");
const adminTable = document.getElementById("admin-table-body");
if (adminStats && adminTable) {
  fetch("http://localhost:8080/requests").then(r => r.json()).then(data => {
    const ok = data.filter(r => r.status === "مقبول").length; // حساب عدد الطلبات المقبولة
    const wait = data.filter(r => r.status === "قيد المراجعة").length; // حساب قيد المراجعة
    const rejected = data.filter(r => r.status === "مرفوض").length; // حساب عدد الطلبات المرفوضة
    adminStats.innerHTML = `<div style="background:#f4f7f5;padding:15px;border:1px solid #14452f;flex:1;"><strong>الكل:</strong> ${data.length}</div><div style="background:#f4f7f5;padding:15px;border:1px solid #28a745;flex:1;"><strong>المقبولة:</strong> ${ok}</div><div style="background:#f4f7f5;padding:15px;border:1px solid #c5a059;flex:1;"><strong>قيد المراجعة:</strong> ${wait}</div><div style="background:#f4f7f5;padding:15px;border:1px solid #dc3545;flex:1;"><strong>المرفوضة:</strong> ${rejected}</div>`;
    data.forEach(req => { adminTable.innerHTML += `<tr><td>#${req.id}</td><td>${req.title}</td><td>${req.status}</td></tr>`; });
  });
}

// 8. إظهار رابط العودة لصفحة المدير داخل لوحة الموظف إذا كان الشخص المسجل هو المدير
const navBar = document.querySelector("nav");
if (localStorage.getItem("userRole") === "admin" && navBar && window.location.pathname.includes("dashboard.html")) {
  navBar.innerHTML += `<a href="admin.html">إحصائيات المدير</a>`;
}
// 9. دالة البحث الفوري في جدول المدير العام (تبحث في الرقم والعنوان والحالة)
function searchAdminTable() {
  const query = document.getElementById("admin-search").value.toLowerCase();
  const rows = document.querySelectorAll("#admin-table-body tr");
  rows.forEach(row => {
    const text = row.innerText.toLowerCase();
    row.style.display = text.includes(query) ? "" : "none";
  });
}

// 10. دالة البحث الفوري في جدول طلباتي للمستخدم
function searchUserTable() {
  const query = document.getElementById("user-search").value.toLowerCase();
  const rows = document.querySelectorAll("#requests-body tr");
  rows.forEach(row => {
    const text = row.innerText.toLowerCase();
    row.style.display = text.includes(query) ? "" : "none";
  });
}