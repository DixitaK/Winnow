package app.winnow.mobile;

import android.app.Activity;
import android.app.NotificationManager;
import android.content.ComponentName;
import android.content.Intent;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;


@CapacitorPlugin(name = "WinnowAccess")
public class WinnowAccessPlugin extends Plugin {
    private String lastPicked;
    private boolean allowed() { return UsageReminderJob.allowed(getContext()); }

    @PluginMethod public void status(PluginCall call) {
        JSObject out = new JSObject(), rules = new JSObject();
        out.put("allowed",allowed());
        UsageReminderJob.rules(getContext()).getAll().forEach((pkg,minutes)->rules.put(pkg,minutes));
        out.put("rules",rules);
        call.resolve(out);
    }

    @PluginMethod public void enable(PluginCall call) {
        String pkg = call.getString("app");
        Integer limit = call.getInt("minutes");
        if(pkg==null || !pkg.equals(lastPicked) || limit==null || limit<1 || limit>1440) {
            call.reject("Choose an app and a time limit first."); return;
        }
        if(!allowed() || !getContext().getSystemService(NotificationManager.class).areNotificationsEnabled()) {
            call.reject("Allow usage and notifications first."); return;
        }
        UsageReminderJob.rules(getContext()).edit().putInt(pkg,limit).apply();
        if(!UsageReminderJob.schedule(getContext())) {
            UsageReminderJob.rules(getContext()).edit().remove(pkg).apply();
            call.reject("This phone could not schedule background checks."); return;
        }
        lastPicked=null;
        status(call);
    }

    @PluginMethod public void disable(PluginCall call) {
        String pkg=call.getString("app");
        if(pkg!=null) UsageReminderJob.remove(getContext(),pkg);
        status(call);
    }

    @PluginMethod public void takeOpen(PluginCall call) {
        JSObject out=new JSObject();
        out.put("open",MainActivity.pendingPick.getAndSet(false));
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
        lastPicked=chosen.getPackageName();
        JSObject out=new JSObject();
        out.put("name",lastPicked);
        call.resolve(out);
    }
}
