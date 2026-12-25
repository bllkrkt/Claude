plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.plugin.compose")
    id("org.jetbrains.kotlin.plugin.serialization")
}

// İmza bilgileri depoda durmaz: GitHub Secrets'tan ya da yerelde ortam değişkeninden gelir.
val anahtarDosyasi: String? = System.getenv("HAVA_ANAHTAR_DOSYASI")
val anahtarSifresi: String? = System.getenv("HAVA_ANAHTAR_SIFRE")
val surumNo = (System.getenv("HAVA_SURUM_NO") ?: "1").toInt()

android {
    namespace = "com.bilal.havadurumu"
    compileSdk { version = release(37) { minorApiLevel = 1 } }

    defaultConfig {
        applicationId = "com.bilal.havadurumu"
        minSdk = 26
        targetSdk = 37
        versionCode = surumNo
        versionName = "1.0.$surumNo"
    }
    androidResources { localeFilters += listOf("tr") }

    signingConfigs {
        if (anahtarDosyasi != null && anahtarSifresi != null) create("yayin") {
            storeFile = file(anahtarDosyasi)
            storePassword = anahtarSifresi
            keyAlias = "hava"
            keyPassword = anahtarSifresi
        }
    }
    buildTypes {
        debug { applicationIdSuffix = ".deneme" }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.findByName("yayin")
        }
    }
    buildFeatures { compose = true; buildConfig = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    testOptions.unitTests {
        isIncludeAndroidResources = true
        all {
            it.maxHeapSize = "2g"; it.maxParallelForks = 2
            it.systemProperty("robolectric.pixelCopyRenderMode", "hardware")
            it.systemProperty("cikti", System.getenv("HAVA_CIKTI") ?: layout.buildDirectory.dir("goruntu").get().asFile.path)
        }
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2026.12.00"))
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.activity:activity-compose:1.13.1")
    implementation("androidx.core:core-ktx:1.20.0")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.11.1")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.11.1")
    implementation("androidx.datastore:datastore:1.3.0")
    implementation("androidx.work:work-runtime-ktx:2.12.0")
    implementation("androidx.glance:glance-appwidget:1.2.0")
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.13.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.11.0")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.11.0")
    testImplementation("org.robolectric:robolectric:4.18.1")
    testImplementation(platform("androidx.compose:compose-bom:2026.12.00"))
    testImplementation("androidx.compose.ui:ui-test-junit4")
    testImplementation("androidx.work:work-testing:2.12.0")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
