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