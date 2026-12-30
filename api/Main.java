import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;

public class Main {
    // اسم الملف النصي الذي تُحفظ فيه الطلبات بشكل دائم على القرص
    static final String FILE_NAME = "requests.txt";

    // دالة مساعدة تجلب التاريخ والوقت الحالي من الجهاز بصيغة (سنة-شهر-يوم ساعة:دقيقة)
    static String nowTime() {
        return LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"));
    }

    // دالة تحفظ قائمة الطلبات من الذاكرة إلى ملف requests.txt لكي لا تضيع عند إغلاق السيرفر
    static void saveToFile(ArrayList<Request> requests) throws IOException {
        ArrayList<String> lines = new ArrayList<>();
        for (Request r : requests) {
            // نجمع بيانات كل طلب في سطر واحد مفصول بفاصلة منقوطة (;)
            lines.add(r.id + ";" + r.title + ";" + r.category + ";" + r.description + ";" + r.status + ";" + r.date + ";" + r.history + ";" + r.priority);
        }
        Files.write(Paths.get(FILE_NAME), lines, StandardCharsets.UTF_8);
    }

    // دالة تقرأ الطلبات المحفوظة من ملف requests.txt عند تشغيل السيرفر لأول مرة
    static ArrayList<Request> loadFromFile() throws IOException {
        ArrayList<Request> list = new ArrayList<>();
        Path path = Paths.get(FILE_NAME);
        if (Files.exists(path)) {
            for (String line : Files.readAllLines(path, StandardCharsets.UTF_8)) {
                String[] p = line.split(";"); // تقسيم السطر إلى 8 خانات
                if (p.length == 8) {
                    list.add(new Request(Integer.parseInt(p[0]), p[1], p[2], p[3], p[4], p[5], p[6], p[7]));
                }
            }
        }
    
        return list;
    }

    public static void main(String[] args) throws Exception {
        // 1. تحميل الطلبات المحفوظة إلى الذاكرة عند بدء التشغيل
        ArrayList<Request> requests = loadFromFile();
        // 2. إنشاء خادم HTTP على المنفذ (Port) رقم 8080
        HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);

        // 3. المسار الأول (/requests): يستقبل طلبات العرض (GET) وإضافة طلب جديد (POST)
        server.createContext("/requests", exchange -> {
            // تفعيل ترويسات CORS للسماح لصفحات الويب بالاتصال بالسيرفر دون حظر
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
            exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");

            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

           // إذا كان الطلب من نوع POST: نقرأ بيانات الطلب الجديد ونضيفه للقائمة ونحفظه بالملف
            if ("POST".equals(exchange.getRequestMethod())) {
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                String title = body.replaceAll(".*\"title\":\"([^\"]+)\".*", "$1");
                String category = body.contains("\"category\"") ? body.replaceAll(".*\"category\":\"([^\"]+)\".*", "$1") : "عام";
                String desc = body.contains("\"description\"") ? body.replaceAll(".*\"description\":\"([^\"]+)\".*", "$1") : "لا يوجد وصف";
                String timeNow = nowTime();
                String today = timeNow.split(" ")[0];
                String priority = body.contains("\"priority\"") ? body.replaceAll(".*\"priority\":\"([^\"]+)\".*", "$1") : "عادي";
                int newId = 101 + requests.size();
                requests.add(new Request(newId, title, category, desc, "قيد المراجعة", today, "تم تقديم الطلب بتاريخ " + timeNow, priority));
                saveToFile(requests);
            }

            // تحويل قائمة الطلبات في الذاكرة إلى نص بصيغة JSON لإرسالها للمتصفح
            StringBuilder response = new StringBuilder("[");
            for (int i = 0; i < requests.size(); i++) {
                Request r = requests.get(i);
                response.append("{\"id\":").append(r.id)
                        .append(",\"title\":\"").append(r.title)
                        .append("\",\"category\":\"").append(r.category)
                        .append("\",\"description\":\"").append(r.description)
                        .append("\",\"status\":\"").append(r.status)
                        .append("\",\"date\":\"").append(r.date)
                        .append("\",\"history\":\"").append(r.history)
                        .append("\",\"priority\":\"").append(r.priority).append("\"}");


                if (i < requests.size() - 1) response.append(",");
            }
            response.append("]");

            byte[] bytes = response.toString().getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json; charset=UTF-8");
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        });

        // 4. المسار الثاني (/update-status): يستقبل قرار الموظف (قبول/رفض) ويحدّث حالة الطلب
        server.createContext("/update-status", exchange -> {
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "POST, OPTIONS");
            exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");

            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if ("POST".equals(exchange.getRequestMethod())) {
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                int id = Integer.parseInt(body.replaceAll(".*\"id\":(\\d+).*", "$1"));
                String status = body.replaceAll(".*\"status\":\"([^\"]+)\".*", "$1");

                // البحث عن الطلب بالرقم وتحديث حالته وحفظ التعديل بالملف
                for (Request r : requests) {
                    if (r.id == id) {
                        r.updateStatus(status, nowTime());
                        saveToFile(requests);
                        break;
                    }
                }
            }

            byte[] bytes = "{\"ok\":true}".getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json; charset=UTF-8");
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        });
// 5. المسار الثالث (/delete-request): يحذف الطلب من القائمة ويحدّث الملف النصي
        server.createContext("/delete-request", exchange -> {
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "POST, OPTIONS");
            exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");

            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if ("POST".equals(exchange.getRequestMethod())) {
                // استخراج رقم الطلب المراد حذفه من الرسالة القادمة
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                int id = Integer.parseInt(body.replaceAll(".*\"id\":(\\d+).*", "$1"));

                // حذف الطلب الذي يطابق هذا الرقم من القائمة وحفظ التعديل بالملف
                requests.removeIf(r -> r.id == id);
                saveToFile(requests);
            }

            byte[] bytes = "{\"deleted\":true}".getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json; charset=UTF-8");
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        });
        // تشغيل السيرفر والبدء باستقبال الطلبات
        server.start();
        System.out.println("Server is running with Request History!");
    }
}