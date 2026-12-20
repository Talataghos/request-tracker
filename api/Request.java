public class Request {
    int id;
    String title;
    String status;

    public Request(int id, String title, String status) {
        this.id = id;
        this.title = title;
        this.status = status;
    }

    public void printInfo() {
        System.out.println("#" + id + " - " + title + " [" + status + "]");
    }
    public void updateStatus(String newStatus) {
        this.status = newStatus;
    }
}