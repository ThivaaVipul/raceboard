package app.raceboard;

import android.content.Intent;
import androidx.browser.customtabs.CustomTabsService;
import com.google.androidbrowserhelper.trusted.LauncherActivity;
import com.google.androidbrowserhelper.trusted.TwaLauncher;

/** Opens the game in Chrome when the phone has it, and otherwise in the phone's own browser: Brave showed an address bar. */
public class Launcher extends LauncherActivity {
    private static final String CHROME = "com.android.chrome";

    @Override
    protected TwaLauncher createTwaLauncher() {
        Intent fullScreen = new Intent(CustomTabsService.ACTION_CUSTOM_TABS_CONNECTION)
                .addCategory(CustomTabsService.TRUSTED_WEB_ACTIVITY_CATEGORY).setPackage(CHROME);
        boolean chrome = getPackageManager().resolveService(fullScreen, 0) != null;
        return chrome ? new TwaLauncher(this, CHROME, getTaskId()) : super.createTwaLauncher();
    }
}
