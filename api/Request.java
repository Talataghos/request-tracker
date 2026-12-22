public class Request {
    int id;
    String title;
    String category;
    String description;
    String status;
    String date;

    public Request(int id, String title, String category, String description, String status, String date) {
        this.id = id;
        this.title = title;
        this.category = category;
        this.description = description;
        this.status = status;
        this.date = date;
    }

    public void updateStatus(String newStatus) {
        this.status = newStatus;
    }
}