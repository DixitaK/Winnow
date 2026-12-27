package app.winnow.mobile;

import android.app.*;
import android.app.job.*;
import android.app.usage.*;
import android.content.*;
import android.os.Process;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;

public class UsageReminderJob extends JobService {
    private static final int ID = 8523;
    private static final String CHANNEL = "winnow.usage";
    private final ExecutorService queue = Executors.newSingleThreadExecutor();
    private Future<?> running;

    static SharedPreferences rules(Context c) {
        return c.getSharedPreferences("usageRules", MODE_PRIVATE);
    }
    static boolean allowed(Context c) {
        AppOpsManager ops = c.getSystemService(AppOpsManager.class);
        return ops != null && ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS,
            Process.myUid(),c.getPackageName()) == AppOpsManager.MODE_ALLOWED;
    }
    static boolean schedule(Context c) {
        JobScheduler jobs = c.getSystemService(JobScheduler.class);
        if (rules(c).getAll().isEmpty()) { jobs.cancel(ID); return true; }
        if (jobs.getPendingJob(ID) != null) return true;
        JobInfo job = new JobInfo.Builder(ID, new ComponentName(c,UsageReminderJob.class))
            .setPeriodic(15*60*1000L).setPersisted(true).build();
        return jobs.schedule(job) == JobScheduler.RESULT_SUCCESS;
    }
    // Reconstruct foreground intervals since local midnight, counting overlapping activities once.
    static long minutes(Context c,String pkg,long now) {
        long start = Instant.ofEpochMilli(now).atZone(ZoneId.systemDefault()).toLocalDate()
            .atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli();
        UsageEvents events = c.getSystemService(UsageStatsManager.class).queryEvents(start,now);
        if (events==null) return 0;
        UsageEvents.Event e = new UsageEvents.Event();
        long total=0, since=-1;
        Set<String> foreground = new HashSet<>();
        while(events.hasNextEvent()) {
            events.getNextEvent(e);
            int type=e.getEventType();
            if(type==UsageEvents.Event.SCREEN_NON_INTERACTIVE || type==UsageEvents.Event.DEVICE_SHUTDOWN) {
                foreground.clear();
            } else if(!pkg.equals(e.getPackageName())) continue;
            else if(type==UsageEvents.Event.MOVE_TO_FOREGROUND) {
                if(foreground.isEmpty()) since=e.getTimeStamp();
                foreground.add(e.getClassName());
            } else if(type==UsageEvents.Event.MOVE_TO_BACKGROUND || type==UsageEvents.Event.ACTIVITY_STOPPED) {
                foreground.remove(e.getClassName());
            }
            if(since>=0 && foreground.isEmpty()) {
                total+=Math.max(0,e.getTimeStamp()-since);
                since=-1;
            }
        }
        return (total+(since>=0 ? Math.max(0,now-since) : 0))/60000L;
    }
    private void check() {
        NotificationManager notices=getSystemService(NotificationManager.class);
        if (!allowed(this) || !notices.areNotificationsEnabled()) return;
        notices.createNotificationChannel(new NotificationChannel(CHANNEL,"Time reminders",NotificationManager.IMPORTANCE_DEFAULT));
        if(notices.getNotificationChannel(CHANNEL).getImportance()==NotificationManager.IMPORTANCE_NONE)return;
        SharedPreferences sent=getSharedPreferences("usageSent", MODE_PRIVATE);
        String day=LocalDate.now().toString();
        for(Map.Entry<String,?> entry:rules(this).getAll().entrySet()) {
            String pkg=entry.getKey();
            int limit=(Integer)entry.getValue();
            if(day.equals(sent.getString(pkg,"")) || minutes(this,pkg,System.currentTimeMillis())<limit) continue;
            if(Thread.currentThread().isInterrupted()||!allowed(this)||rules(this).getInt(pkg,0)!=limit) return;
            Intent open=new Intent(this,MainActivity.class).setAction("app.winnow.mobile.PICK")
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent tap=PendingIntent.getActivity(this,ID,open,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
            Notification alert=new Notification.Builder(this,CHANNEL)
                .setSmallIcon(android.R.drawable.ic_dialog_info).setAutoCancel(true)
                .setVisibility(Notification.VISIBILITY_PRIVATE).setContentIntent(tap)
                .setContentTitle("Time for a pause?")
                .setContentText("You reached "+limit+" minutes. See what fits your priority.").build();
            notices.notify(pkg,ID,alert);
            sent.edit().putString(pkg,day).apply();
        }
    }
    static void remove(Context c,String pkg) {
        rules(c).edit().remove(pkg).apply();
        c.getSystemService(NotificationManager.class).cancel(pkg,ID);
        schedule(c);
    }
    @Override public boolean onStartJob(JobParameters params) {
        running=queue.submit(()->{
            try { check(); } catch(SecurityException ignored) { /* Permission revoked during a check. */ }
            finally { if(!Thread.currentThread().isInterrupted()) jobFinished(params,false); }
        });
        return true;
    }
    @Override public boolean onStopJob(JobParameters params) {
        if(running!=null) running.cancel(true);
        return false;
    }
    @Override public void onDestroy() { queue.shutdownNow();super.onDestroy(); }
}
