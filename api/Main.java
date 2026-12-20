public class Main {
    public static void main(String[] args) {
        Request req1 = new Request(101, "Computer Maintenance", "Pending");
        Request req2 = new Request(102, "Annual Leave", "Approved");

        req1.printInfo();
        req2.printInfo();
    }
}