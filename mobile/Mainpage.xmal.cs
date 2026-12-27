using System.Net.Http;
using System.Text.Json;

namespace RequestTrackerMobile;

public partial class MainPage : ContentPage
{
    // كائن للاتصال بسيرفر Java عبر الإنترنت/الشبكة المحلية
    private readonly HttpClient _httpClient = new HttpClient();

    public MainPage()
    {
        InitializeComponent();
        LoadRequestsFromApi(); // جلب الطلبات تلقائياً عند فتح التطبيق
    }

    // دالة غير متزامنة (Async) تجلب قائمة الطلبات من الـ API
    private async void LoadRequestsFromApi()
    {
        try
        {
            // الاتصال بمسار GET /requests في خادم Java
            string url = "http://localhost:8080/requests";
            string jsonResponse = await _httpClient.GetStringAsync(url);

            // تحويل النص القادم من السيرفر إلى قائمة طلبات وعرضها في الواجهة
            var requests = JsonSerializer.Deserialize<List<RequestItem>>(jsonResponse);
            RequestsListView.ItemsSource = requests;
        }
        catch (Exception ex)
        {
            await DisplayAlert("تنبيه الاتصال", "تعذر الاتصال بسيرفر محافظة دمشق: " + ex.Message, "حسناً");
        }
    }
}

// كلاس يمثل بيانات الطلب الواحد في تطبيق الموبايل
public class RequestItem
{
    public int id { get; set; }
    public string title { get; set; }
    public string category { get; set; }
    public string status { get; set; }
    public string date { get; set; }
}