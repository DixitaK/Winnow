package app.winnow.mobile;

import android.app.Activity;
import android.app.AppOpsManager;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Process;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@CapacitorPlugin(name = "WinnowAccess")
public class WinnowAccessPlugin extends Plugin {
    private boolean allowed() {
        AppOpsManager ops = (AppOpsManager)getContext().getSystemService(Context.APP_OPS_SERVICE);
        return ops != null && ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS,
            Process.myUid(), getContext().getPackageName()) == AppOpsManager.MODE_ALLOWED;
    }

    @PluginMethod public void status(PluginCall call) {
        JSObject out = new JSObject();
        out.put("allowed", allowed());
        call.resolve(out);
    }

    @PluginMethod public void authorize(PluginCall call) {
        try {
            startActivityForResult(call, new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS), "fromSettings");
        } catch (RuntimeException ex) {
            call.reject("Open Settings, then Special app access, Usage access and Winnow.");
        }
    }

    @ActivityCallback private void fromSettings(PluginCall call, ActivityResult result) {
        if (call != null) status(call);
    }

    @PluginMethod public void choose(PluginCall call) {
        if (!allowed()) { call.reject("Turn on Usage Access first."); return; }
        Intent launcher = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
        Intent picker = new Intent(Intent.ACTION_PICK_ACTIVITY).putExtra(Intent.EXTRA_INTENT, launcher);
        try {
            startActivityForResult(call, picker, "picked");
        } catch (RuntimeException ex) {
            call.reject("An app picker is unavailable on this device.");
        }
    }

    @ActivityCallback private void picked(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        ComponentName chosen = data == null ? null : data.getComponent();
        if (result.getResultCode() != Activity.RESULT_OK || chosen == null || !allowed()) {
            call.reject("No app selected or access revoked.");
            return;
        }
        String pkg = chosen.getPackageName();
        long start = LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli();
        UsageStatsManager usage = (UsageStatsManager)getContext().getSystemService(Context.USAGE_STATS_SERVICE);
        try {
            List<UsageStats> reports = usage.queryUsageStats(UsageStatsManager.INTERVAL_DAILY,
                start, System.currentTimeMillis());
            UsageStats latest = null;
            if (reports != null) for (UsageStats row : reports) {
                if (pkg.equals(row.getPackageName()) &&
                    (latest == null || row.getLastTimeStamp() > latest.getLastTimeStamp())) latest = row;
            }
            if (latest == null) { call.reject("No daily usage report available for this app."); return; }
            JSObject out = new JSObject();
            out.put("name", pkg);
            out.put("minutes", latest.getTotalTimeInForeground()/60000L);
            call.resolve(out);
        } catch (RuntimeException e) { call.reject("Unable to read usage. Check Usage Access."); }
    }
}
