package es.myfisher.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.location.Location;
import android.location.LocationManager;
import android.os.Build;
import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.TimeZone;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

public class WeeklyFishingForecastReceiver extends BroadcastReceiver {
    private static final String CHANNEL = "weekly_fishing_forecast";
    private static final int REQUEST = 7319;
    private static final ExecutorService EXECUTOR = Executors.newSingleThreadExecutor();

    public static void schedule(Context context) {
        createChannel(context);
        Calendar next = Calendar.getInstance();
        next.set(Calendar.DAY_OF_WEEK, Calendar.SUNDAY);
        next.set(Calendar.HOUR_OF_DAY, 9);
        next.set(Calendar.MINUTE, 0);
        next.set(Calendar.SECOND, 0);
        next.set(Calendar.MILLISECOND, 0);
        if (next.getTimeInMillis() <= System.currentTimeMillis()) next.add(Calendar.DAY_OF_YEAR, 7);
        Intent intent = new Intent(context, WeeklyFishingForecastReceiver.class);
        PendingIntent pending = PendingIntent.getBroadcast(context, REQUEST, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms != null) alarms.setInexactRepeating(AlarmManager.RTC_WAKEUP,
            next.getTimeInMillis(), AlarmManager.INTERVAL_DAY * 7, pending);
    }

    private static void createChannel(Context context) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = new NotificationChannel(CHANNEL,
                "Mejor día para pescar", NotificationManager.IMPORTANCE_DEFAULT);
            channel.setDescription("Aviso semanal con el mejor día de pesca según el tiempo de tu zona.");
            NotificationManager manager = context.getSystemService(NotificationManager.class);
            if (manager != null) manager.createNotificationChannel(channel);
        }
    }

    @Override public void onReceive(Context context, Intent intent) {
        final PendingResult pending = goAsync();
        final Context app = context.getApplicationContext();
        EXECUTOR.execute(() -> {
            try { calculateAndNotify(app); }
            catch (Exception error) {
                notifyUser(app, "No hemos podido consultar la previsión de esta semana. Abre Tiempo y actividad para actualizarla.");
            } finally { pending.finish(); }
        });
    }

    private static void calculateAndNotify(Context context) throws Exception {
        SharedPreferences prefs = context.getSharedPreferences("fishrank_weather", Context.MODE_PRIVATE);
        double lat = Double.longBitsToDouble(prefs.getLong("latitude", Double.doubleToLongBits(Double.NaN)));
        double lon = Double.longBitsToDouble(prefs.getLong("longitude", Double.doubleToLongBits(Double.NaN)));

        if (Double.isNaN(lat) || Double.isNaN(lon)) {
            LocationManager manager = (LocationManager) context.getSystemService(Context.LOCATION_SERVICE);
            try {
                if (context.checkSelfPermission(android.Manifest.permission.ACCESS_COARSE_LOCATION) == android.content.pm.PackageManager.PERMISSION_GRANTED
                    || context.checkSelfPermission(android.Manifest.permission.ACCESS_FINE_LOCATION) == android.content.pm.PackageManager.PERMISSION_GRANTED) {
                    Location location = null;
                    try { location = manager.getLastKnownLocation(LocationManager.NETWORK_PROVIDER); } catch (Exception ignored) {}
                    if (location == null) try { location = manager.getLastKnownLocation(LocationManager.GPS_PROVIDER); } catch (Exception ignored) {}
                    if (location != null) { lat = location.getLatitude(); lon = location.getLongitude(); }
                }
            } catch (Exception ignored) {}
        }
        if (Double.isNaN(lat) || Double.isNaN(lon)) {
            notifyUser(context, "Abre Tiempo y actividad y permite el acceso a tu ubicación para calcular el mejor día de pesca de tu zona.");
            return;
        }

        String coordinates = String.format(Locale.US, "lat=%.3f&lon=%.3f", lat, lon);
        JSONObject seven = fetchJson("https://www.7timer.info/bin/api.pl?" + coordinates + "&product=meteo&output=json");
        JSONObject rain = null;
        try {
            rain = fetchJson("https://api.freeweatherapi.org/v1/forecast?"
                + String.format(Locale.US, "lat=%.5f&lon=%.5f", lat, lon) + "&days=7");
        } catch (Exception ignored) {}

        JSONArray points = seven.optJSONArray("dataseries");
        if (points == null || points.length() == 0) throw new Exception("7Timer no ha devuelto previsión.");

        String init = seven.optString("init", "");
        if (init.length() < 10) throw new Exception("Fecha de previsión no válida.");
        Calendar base = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        base.clear();
        base.set(
            Integer.parseInt(init.substring(0, 4)),
            Integer.parseInt(init.substring(4, 6)) - 1,
            Integer.parseInt(init.substring(6, 8)),
            Integer.parseInt(init.substring(8, 10)), 0
        );

        Map<String, DayStats> days = new HashMap<>();
        SimpleDateFormat keyFormat = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
        SimpleDateFormat dayFormat = new SimpleDateFormat("EEEE d 'de' MMMM", new Locale("es", "ES"));

        for (int i = 0; i < points.length(); i++) {
            JSONObject point = points.optJSONObject(i);
            if (point == null) continue;
            Calendar forecastTime = (Calendar) base.clone();
            forecastTime.add(Calendar.HOUR_OF_DAY, point.optInt("timepoint", 0));
            String key = keyFormat.format(forecastTime.getTime());
            DayStats stats = days.get(key);
            if (stats == null) { stats = new DayStats(forecastTime.getTimeInMillis()); days.put(key, stats); }

            double temp = point.optDouble("temp2m", Double.NaN);
            if (!Double.isNaN(temp)) { stats.tempTotal += temp; stats.tempCount++; }
            double wind = windMidpointKmh(point.optJSONObject("wind10m"));
            if (!Double.isNaN(wind)) { stats.windTotal += wind; stats.windCount++; }
            double pressure = pressure(point);
            if (!Double.isNaN(pressure)) { stats.pressureTotal += pressure; stats.pressureCount++; }
        }

        Map<String, Double> rainByDay = new HashMap<>();
        if (rain != null) {
            JSONArray daily = rain.optJSONArray("daily");
            if (daily != null) {
                for (int i = 0; i < daily.length(); i++) {
                    JSONObject item = daily.optJSONObject(i);
                    if (item == null) continue;
                    double probability = item.optDouble("precipitation_prob_max",
                        item.optDouble("precipitation_probability_max", Double.NaN));
                    if (!Double.isNaN(probability)) rainByDay.put(item.optString("date", ""), probability);
                }
            }
        }

        String bestDate = null;
        DayStats best = null;
        double bestScore = -1;
        for (Map.Entry<String, DayStats> entry : days.entrySet()) {
            DayStats stats = entry.getValue();
            if (stats.tempCount == 0) continue;
            double temp = stats.tempTotal / stats.tempCount;
            double wind = stats.windCount == 0 ? 15 : stats.windTotal / stats.windCount;
            double pressure = stats.pressureCount == 0 ? Double.NaN : stats.pressureTotal / stats.pressureCount;
            Double rainChance = rainByDay.get(entry.getKey());
            double thermal = Math.max(0, 100 - Math.abs(temp - 20) * 5);
            double dry = rainChance == null ? 60 : Math.max(0, 100 - rainChance * 0.75);
            double breeze = Math.max(0, 100 - Math.max(0, wind - 8) * 4);
            double pressureScore = Double.isNaN(pressure) ? 60 : Math.max(35, 100 - Math.abs(pressure - 1013) * 2.1);
            double score = thermal * 0.25 + dry * 0.45 + breeze * 0.20 + pressureScore * 0.10;
            if (score > bestScore) { bestScore = score; bestDate = entry.getKey(); best = stats; }
        }
        if (best == null) throw new Exception("No hay días disponibles.");

        Double rainChance = rainByDay.get(bestDate);
        double wind = best.windCount == 0 ? Double.NaN : best.windTotal / best.windCount;
        String rainText = rainChance == null ? "probabilidad de lluvia no disponible" : "lluvia: " + Math.round(rainChance) + "%";
        String windText = Double.isNaN(wind) ? "viento no disponible" : "viento estimado: " + Math.round(wind) + " km/h";
        String message = "Según 7Timer, el mejor día de esta semana parece ser el "
            + dayFormat.format(new Date(best.millis)) + ". " + rainText + " · " + windText
            + ". Es una estimación meteorológica, no garantiza actividad ni picadas.";
        notifyUser(context, message);
    }

    private static double pressure(JSONObject point) {
        return point.optDouble("msl_pressure",
            point.optDouble("pressure", point.optDouble("mslp", Double.NaN)));
    }

    private static double windMidpointKmh(JSONObject wind) {
        if (wind == null) return Double.NaN;
        int code = wind.optInt("speed", -1);
        double[][] ranges = {
            {0, 0}, {0, 1.08}, {1.08, 12.24}, {12.24, 28.8}, {28.8, 38.88},
            {38.88, 61.92}, {61.92, 88.2}, {88.2, 117.36}, {117.36, 132.12},
            {132.12, 149.04}, {149.04, 166.32}, {166.32, 183.24},
            {183.24, 201.24}, {201.24, 220}
        };
        if (code < 1 || code > 13) return Double.NaN;
        return (ranges[code][0] + ranges[code][1]) / 2.0;
    }

    private static JSONObject fetchJson(String address) throws Exception {
        HttpURLConnection connection = null;
        try {
            connection = (HttpURLConnection) new URL(address).openConnection();
            connection.setConnectTimeout(15000);
            connection.setReadTimeout(18000);
            connection.setRequestProperty("Accept", "application/json");
            connection.setRequestProperty("User-Agent", "MyFisherApp-Android/1.0");
            int status = connection.getResponseCode();
            InputStream stream = status >= 200 && status < 300 ? connection.getInputStream() : connection.getErrorStream();
            if (stream == null) throw new Exception("HTTP " + status);
            StringBuilder body = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(stream, StandardCharsets.UTF_8))) {
                String line; while ((line = reader.readLine()) != null) body.append(line);
            }
            if (status < 200 || status >= 300) throw new Exception("HTTP " + status);
            return new JSONObject(body.toString());
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    private static void notifyUser(Context context, String message) {
        createChannel(context);
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
            ? new Notification.Builder(context, CHANNEL) : new Notification.Builder(context);
        builder.setSmallIcon(R.mipmap.ic_launcher).setContentTitle("My Fisher App · Tu semana de pesca")
            .setContentText(message).setStyle(new Notification.BigTextStyle().bigText(message)).setAutoCancel(true);
        Intent launch = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (launch != null) builder.setContentIntent(PendingIntent.getActivity(context, 7320, launch,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager != null) manager.notify(7319, builder.build());
    }

    private static class DayStats {
        final long millis;
        double tempTotal, windTotal, pressureTotal;
        int tempCount, windCount, pressureCount;
        DayStats(long millis) { this.millis = millis; }
    }
}