package app.winnow.mobile;

import android.os.Bundle;
import android.content.Intent;
import java.util.concurrent.atomic.AtomicBoolean;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    static final AtomicBoolean pendingPick=new AtomicBoolean(false);
    private void checkTap(Intent intent){
        if(intent!=null && "app.winnow.mobile.PICK".equals(intent.getAction())){
            pendingPick.set(true);
            intent.setAction(null);
        }
    }
    @Override protected void onNewIntent(Intent intent){
        checkTap(intent);
        super.onNewIntent(intent);
        if(pendingPick.get() && getBridge()!=null) getBridge().triggerWindowJSEvent("winnowPick");
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        checkTap(getIntent());
        registerPlugin(WinnowAccessPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
