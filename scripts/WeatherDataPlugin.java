package es.myfisher.app;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;
import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

@CapacitorPlugin(name = "WeatherData")
public class WeatherDataPlugin extends Plugin {
    @PluginMethod
    public void getForecast(PluginCall call) {
        Double lat = call.getDouble("lat");
        Double lon = call.getDouble("lon");
        if (lat == null || lon == null || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
            call.reject("Coordenadas de ubicación no válidas.");
            return;
        }

        new Thread(() -> {
            try {
                String latitude = String.format(Locale.US, "%.3f", lat);
                String longitude = String.format(Locale.US, "%.3f", lon);
                String sevenUrl = "https://www.7timer.info/bin/api.pl?lat=" + latitude
                    + "&lon=" + longitude + "&product=meteo&output=json";
                JSONObject sevenTimer = fetchJson(sevenUrl);

                JSONObject rainForecast = null;
                String rainError = null;
                try {
                    String rainUrl = "https://api.freeweatherapi.org/v1/forecast?lat="
                        + String.format(Locale.US, "%.5f", lat)
                        + "&lon=" + String.format(Locale.US, "%.5f", lon) + "&days=7";
                    rainForecast = fetchJson(rainUrl);
                } catch (Exception error) {
                    rainError = error.getMessage() == null ? "Servicio de lluvia no disponible" : error.getMessage();
                }

                JSObject result = new JSObject();
                result.put("sevenTimer", sevenTimer);
                result.put("rainForecast", rainForecast == null ? JSONObject.NULL : rainForecast);
                result.put("rainError", rainError == null ? JSONObject.NULL : rainError);
                call.resolve(result);
            } catch (Exception error) {
                call.reject("No se pudo consultar la previsión de 7Timer: "
                    + (error.getMessage() == null ? "error de conexión" : error.getMessage()), error);
            }
        }, "MyFisherWeather").start();
    }

    private JSONObject fetchJson(String address) throws Exception {
        HttpURLConnection connection = null;
        try {
            connection = (HttpURLConnection) new URL(address).openConnection();
            connection.setRequestMethod("GET");
            connection.setConnectTimeout(15000);
            connection.setReadTimeout(18000);
            connection.setRequestProperty("Accept", "application/json");
            connection.setRequestProperty("User-Agent", "MyFisherApp-Android/1.0");
            connection.setRequestProperty("Cache-Control", "no-cache");

            int status = connection.getResponseCode();
            InputStream stream = status >= 200 && status < 300
                ? connection.getInputStream() : connection.getErrorStream();
            if (stream == null) throw new Exception("Respuesta HTTP " + status);

            StringBuilder body = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(stream, StandardCharsets.UTF_8))) {
                String line;
                while ((line = reader.readLine()) != null) body.append(line);
            }
            if (status < 200 || status >= 300) throw new Exception("HTTP " + status);
            JSONObject json = new JSONObject(body.toString());
            return json;
        } finally {
            if (connection != null) connection.disconnect();
        }
    }
}