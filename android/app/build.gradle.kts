// The Android app: raceboard.web.app, full screen, in Chrome or else the phone's own browser (a Trusted Web Activity).
// Launcher.java makes that choice; the rest comes from Google's androidbrowserhelper. An update of the game needs no new app.
plugins {
    id("com.android.application")
}

// The workflow passes these on from the repository's secrets. Without them the app gets a throwaway debug signature
val keystore: String? = System.getenv("KEYSTORE")

android {
    namespace = "app.raceboard"
    compileSdk = 36

    defaultConfig {
        applicationId = "app.raceboard"
        minSdk = 24
        targetSdk = 36
        versionCode = (System.getenv("VERSION_CODE") ?: "1").toInt()
        versionName = "1.0.${System.getenv("VERSION_CODE") ?: "0"}"
    }

    signingConfigs {
        if (keystore != null) {
            create("release") {
                storeFile = file(keystore)
                storePassword = System.getenv("KEYSTORE_PASSWORD")
                keyAlias = System.getenv("KEY_ALIAS")
                keyPassword = System.getenv("KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            signingConfig = signingConfigs.getByName(if (keystore != null) "release" else "debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation("com.google.androidbrowserhelper:androidbrowserhelper:2.8.0")
}
