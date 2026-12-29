// كلاس يمثل هيكل (نموذج) الطلب الواحد داخل النظام
public class Request {
    // خصائص (بيانات) كل طلب
    int id;              // الرقم التسلسلي للمعاملة
    String title;        // عنوان أو موضوع الطلب
    String category;     // تصنيف المعاملة (دعم تقني، شؤون إدارية، عامة)
    String description;  // الشرح التفصيلي للطلب
    String status;       // الحالة الحالية (قيد المراجعة، مقبول، مرفوض)
    String date;         // تاريخ تقديم الطلب
    String history;      // سجل زمني يوثّق كل حركة وتغيير صار على الطلب
    String priority;     //اولوية الطلب مثل عادي او مستعجل
    // دالة البناء (Constructor): تُستدعى عند إنشاء طلب جديد لتعبئة بياناته الأساسية
    public Request(int id, String title, String category, String description, String status, String date, String history, String priority) {
        this.id = id;
        this.title = title;
        this.category = category;
        this.description = description;
        this.status = status;
        this.date = date;
        this.history = history;
        this.priority = priority;
    }

    // دالة لتحديث حالة الطلب وإضافة هذا التغيير مع وقته إلى سجل المتابعة
    public void updateStatus(String newStatus, String changeDate) {
        this.status = newStatus;
        this.history += " | تم تغيير الحالة إلى (" + newStatus + ") بتاريخ " + changeDate;
    }
}