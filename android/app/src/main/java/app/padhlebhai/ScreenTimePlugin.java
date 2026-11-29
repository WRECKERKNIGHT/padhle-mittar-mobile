package app.padhlebhai;

import android.app.AppOpsManager;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import android.provider.Settings;
import android.util.Log;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CapacitorPlugin(name = "ScreenTime")
public class ScreenTimePlugin extends Plugin {
    private static final String TAG = "ScreenTimePlugin";

    @PluginMethod
    public void isAllowed(PluginCall call) {
        JSObject result = new JSObject();
        result.put("allowed", hasUsageAccess());
        call.resolve(result);
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            call.resolve();
        } catch (ActivityNotFoundException exception) {
            Log.e(TAG, "Usage access settings not available", exception);
            call.reject("USAGE_SETTINGS_UNAVAILABLE");
        }
    }

    @PluginMethod
    public void getUsage(PluginCall call) {
        if (!hasUsageAccess()) {
            call.reject("USAGE_ACCESS_DENIED");
            return;
        }

        int days = Math.max(1, Math.min(call.getInt("days", 1), 7));
        long endTime = System.currentTimeMillis();
        Calendar calendar = Calendar.getInstance();
        calendar.add(Calendar.DAY_OF_YEAR, -days);
        calendar.set(Calendar.HOUR_OF_DAY, 0);
        calendar.set(Calendar.MINUTE, 0);
        calendar.set(Calendar.SECOND, 0);
        calendar.set(Calendar.MILLISECOND, 0);
        long startTime = calendar.getTimeInMillis();

        UsageStatsManager manager =
                (UsageStatsManager) getContext().getSystemService(Context.USAGE_STATS_SERVICE);
        if (manager == null) {
            call.reject("USAGE_STATS_UNAVAILABLE");
            return;
        }

        List<UsageStats> stats = manager.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, startTime, endTime);
        Map<String, Long> minutesByPackage = new HashMap<>();
        if (stats != null) {
            for (UsageStats stat : stats) {
                long minutes = stat.getTotalTimeInForeground() / 60000L;
                if (minutes <= 0 || stat.getLastTimeUsed() < startTime) continue;
                String packageName = stat.getPackageName();
                if (packageName == null || packageName.equals(getContext().getPackageName())) continue;
                minutesByPackage.merge(packageName, minutes, Long::sum);
            }
        }

        List<Map.Entry<String, Long>> entries = new ArrayList<>(minutesByPackage.entrySet());
        entries.sort(Comparator.comparingLong(Map.Entry<String, Long>::getValue).reversed());

        JSArray apps = new JSArray();
        long totalMinutes = 0;
        PackageManager packageManager = getContext().getPackageManager();
        for (Map.Entry<String, Long> entry : entries) {
            long minutes = entry.getValue();
            totalMinutes += minutes;
            JSObject app = new JSObject();
            app.put("packageName", entry.getKey());
            app.put("label", labelForPackage(packageManager, entry.getKey()));
            app.put("minutes", minutes);
            apps.put(app);
        }

        JSObject result = new JSObject();
        result.put("totalMinutes", totalMinutes);
        result.put("apps", apps);
        call.resolve(result);
    }

    private boolean hasUsageAccess() {
        AppOpsManager appOps = (AppOpsManager) getContext().getSystemService(Context.APP_OPS_SERVICE);
        if (appOps == null) return false;
        int mode;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            mode = appOps.unsafeCheckOpNoThrow(
                    AppOpsManager.OPSTR_GET_USAGE_STATS,
                    android.os.Process.myUid(),
                    getContext().getPackageName());
        } else {
            mode = appOps.checkOpNoThrow(
                    AppOpsManager.OPSTR_GET_USAGE_STATS,
                    android.os.Process.myUid(),
                    getContext().getPackageName());
        }
        return mode == AppOpsManager.MODE_ALLOWED;
    }

    private String labelForPackage(PackageManager packageManager, String packageName) {
        try {
            ApplicationInfo info = packageManager.getApplicationInfo(packageName, 0);
            CharSequence label = packageManager.getApplicationLabel(info);
            return label != null ? label.toString() : packageName;
        } catch (PackageManager.NameNotFoundException exception) {
            return packageName;
        }
    }
}
