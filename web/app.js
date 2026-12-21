function confirmRequest() {
  alert("تم إرسال طلبك بنجاح! جاري تحويلك لصفحة طلباتي...");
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