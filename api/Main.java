import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.ArrayList;

public class Main {
    static final String FILE_NAME = "requests.txt";

    // دالة لحفظ جميع الطلبات في ملف نصي بشكل دائم
    static void saveToFile(ArrayList<Request> requests) throws IOException {
        ArrayList<String> lines = new ArrayList<>();
        for (Request r : requests) {
            lines.add(r.id + ";" + r.title + ";" + r.status);
        }
        Files.write(Paths.get(FILE_NAME), lines, StandardCharsets.UTF_8);
    }

    // دالة لقراءة الطلبات المحفوظة عند تشغيل السيرفر
    static ArrayList<Request> loadFromFile() throws IOException {
        ArrayList<Request> list = new ArrayList<>();
        Path path = Paths.get(FILE_NAME);
        if (Files.exists(path)) {
            for (String line : Files.readAllLines(path, StandardCharsets.UTF_8)) {
                String[] parts = line.split(";");
                if (parts.length == 3) {
                    list.add(new Request(Integer.parseInt(parts[0]), parts[1], parts[2]));
                }
            }
        } else {
            list.add(new Request(101, "طلب صيانة حاسوب", "مقبول"));
            list.add(new Request(102, "طلب إجازة سنوية", "قيد المراجعة"));
            saveToFile(list);
        }
        return list;
    }

    public static void main(String[] args) throws Exception {
        ArrayList<Request> requests = loadFromFile();
        HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);

        server.createContext("/requests", exchange -> {
            exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
            exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");

            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if ("POST".equals(exchange.getRequestMethod())) {
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                String title = body.replaceAll(".*\"title\":\"([^\"]+)\".*", "$1");
                int newId = 101 + requests.size();
                requests.add(new Request(newId, title, "قيد المراجعة"));
                saveToFile(requests); // حفظ فوري بعد الإضافة
            }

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
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        });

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

                for (Request r : requests) {
                    if (r.id == id) {
                        r.updateStatus(status);
                        saveToFile(requests); // حفظ فوري بعد تعديل الحالة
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

        server.start();
        System.out.println("Server is running with permanent storage!");
    }
}