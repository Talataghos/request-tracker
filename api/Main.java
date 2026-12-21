import com.sun.net.httpserver.HttpServer;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;

public class Main {
    public static void main(String[] args) throws Exception {
        // 1. تجهيز قائمة الطلبات كما فعلنا سابقاً
        // 1. تجهيز قائمة الطلبات باللغة العربية
        ArrayList<Request> requests = new ArrayList<>();
        requests.add(new Request(101, "طلب صيانة حاسوب", "قيد المراجعة"));
        requests.add(new Request(102, "طلب إجازة سنوية", "مقبول"));
        requests.get(0).updateStatus("مقبول");
       
        // 2. إنشاء سيرفر ويب يعمل على المنفذ 8080
        HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);

        // 3. تحديد المسار /requests للرد على المتصفح بقائمة الطلبات
        server.createContext("/requests", exchange -> {
            StringBuilder response = new StringBuilder("[");
            for (int i = 0; i < requests.size(); i++) {
                Request r = requests.get(i);
                response.append("{\"id\":").append(r.id)
                        .append(",\"title\":\"").append(r.title)
                        .append("\",\"status\":\"").append(r.status).append("\"}");
                if (i < requests.size() - 1) response.append(",");
            }
            response.append("]");

            byte[] bytes = response.toString().getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json; charset=UTF-8");
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        });

        server.start();
        System.out.println("Server is running on http://localhost:8080/requests");
    }
}