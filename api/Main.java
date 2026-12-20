import java.util.ArrayList;

public class Main {
    public static void main(String[] args) {
        // إنشاء قائمة لحفظ جميع الطلبات
        ArrayList<Request> requests = new ArrayList<>();

        // إضافة طلبات جديدة للقائمة
        requests.add(new Request(101, "Computer Maintenance", "Pending"));
        requests.add(new Request(102, "Annual Leave", "Pending"));
        requests.add(new Request(103, "Office Supplies", "Approved"));

        // الموافقة على الطلب الأول وتغيير حالته
        requests.get(0).updateStatus("Approved");

        // طباعة جميع الطلبات الموجودة بالقائمة
        System.out.println("=== All Requests ===");
        for (Request r : requests) {
            r.printInfo();
        }
    }
}