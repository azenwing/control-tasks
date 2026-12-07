"""Prepara o projeto Android gerado pelo Capacitor (pasta android/).

- copia o código nativo dos widgets (native/android) por cima de android/
- registra os 2 widgets no AndroidManifest.xml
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
        <receiver android:name=".TarefasHojeWidget" android:exported="false" android:label="@string/ct_widget_tarefas_name">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/ct_widget_tarefas_info" />
        </receiver>
        <receiver android:name=".CargaDiaWidget" android:exported="false" android:label="@string/ct_widget_carga_name">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/ct_widget_carga_info" />
        </receiver>
"""
if "TarefasHojeWidget" not in text:
    text = text.replace("</application>", receivers + "    </application>", 1)
    manifest.write_text(text, encoding="utf-8")

# 3. Versão
gradle = root / "android" / "app" / "build.gradle"
g = gradle.read_text(encoding="utf-8")
g = re.sub(r"versionCode \d+", f"versionCode {build}", g)
g = re.sub(r'versionName "[^"]*"', f'versionName "0.1.{build}"', g)
gradle.write_text(g, encoding="utf-8")

print(f"Android pronto: versão 0.1.{build} (versionCode {build})")
