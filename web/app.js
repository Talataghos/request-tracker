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