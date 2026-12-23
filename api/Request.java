public class Request {
    int id;
    String title;
    String category;
    String description;
    String status;
    String date;
    String history;

    public Request(int id, String title, String category, String description, String status, String date, String history) {
        this.id = id;
        this.title = title;
        this.category = category;
        this.description = description;
        this.status = status;
        this.date = date;
        this.history = history;
    }

    public void updateStatus(String newStatus, String changeDate) {
        this.status = newStatus;
        this.history += " | تم تغيير الحالة إلى (" + newStatus + ") بتاريخ " + changeDate;
    }
}