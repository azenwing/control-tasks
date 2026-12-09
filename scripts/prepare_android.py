"""Prepara o projeto Android gerado pelo Capacitor (pasta android/).

- copia o código nativo dos widgets (native/android) por cima de android/
- registra os widgets (calendário do dia e calendário do mês) no AndroidManifest.xml
- define a versão do app a partir do número da build

Uso: python3 scripts/prepare_android.py NUMERO_DA_BUILD
"""
import re
import shutil
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
build = int(sys.argv[1]) if len(sys.argv) > 1 else 1

# 1. Código nativo
shutil.copytree(root / "native" / "android", root / "android", dirs_exist_ok=True)

# 2. Manifesto
manifest = root / "android" / "app" / "src" / "main" / "AndroidManifest.xml"
text = manifest.read_text(encoding="utf-8")
receivers = """
        <receiver android:name=".CalendarioWidget" android:exported="false" android:label="@string/ct_widget_cal_name">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/ct_widget_calendario_info" />
        </receiver>
        <receiver android:name=".MesWidget" android:exported="false" android:label="@string/ct_widget_mes_name">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/ct_widget_mes_info" />
        </receiver>
        <service android:name=".MesWidgetService" android:exported="false"
            android:permission="android.permission.BIND_REMOTEVIEWS" />
"""
if "CalendarioWidget" not in text:
    text = text.replace("</application>", receivers + "    </application>", 1)
    manifest.write_text(text, encoding="utf-8")

# 3. Versão
gradle = root / "android" / "app" / "build.gradle"
g = gradle.read_text(encoding="utf-8")
g = re.sub(r"versionCode \d+", f"versionCode {build}", g)
g = re.sub(r'versionName "[^"]*"', f'versionName "0.1.{build}"', g)
gradle.write_text(g, encoding="utf-8")

print(f"Android pronto: versão 0.1.{build} (versionCode {build})")
