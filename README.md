# 🖼️ Image Tools: Resize, Convert, WebP, SVG & Base64 – MiConvert

<p align="center">
  <img src="icons/icon.png" width="128" height="128" alt="MiConvert Image Tools">
</p>

<p align="center">
  <strong>The Ultimate All-in-One Image Toolkit for Visual Studio Code</strong>
</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=MiConvert.miconvert-image-tools"><img src="https://img.shields.io/visual-studio-marketplace/v/MiConvert.miconvert-image-tools?label=VS%20Code%20Marketplace&color=007acc" alt="VS Code Marketplace"></a>
  <a href="https://marketplace.visualstudio.com/items?itemName=MiConvert.miconvert-image-tools"><img src="https://img.shields.io/visual-studio-marketplace/i/MiConvert.miconvert-image-tools?color=4ec9b0" alt="Installs"></a>
  <a href="https://marketplace.visualstudio.com/items?itemName=MiConvert.miconvert-image-tools"><img src="https://img.shields.io/visual-studio-marketplace/r/MiConvert.miconvert-image-tools?color=ffd700" alt="Rating"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="License"></a>
</p>

<p align="center">
  <a href="https://miconvert.com?utm_source=vscode&utm_medium=readme&utm_campaign=vscode-image-tools">🌐 Website</a> •
  <a href="https://marketplace.visualstudio.com/items?itemName=MiConvert.miconvert-image-tools">📦 VS Code Marketplace</a> •
  <a href="https://miconvert.com/en/contact?utm_source=vscode&utm_medium=readme&utm_campaign=vscode-image-tools">📞 Contact</a> •
  <a href="https://github.com/huuhuybn/MiConvert-Image-Resize-Visual-Studio-Extend/issues">🐛 Report Bug</a>
</p>

---

## 📥 Install

### Option 1: VS Code Marketplace (Recommended)
👉 **[Install from VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=MiConvert.miconvert-image-tools)**

Or search **"MiConvert Image Tools"** in the VS Code Extensions panel (`Ctrl+Shift+X` / `Cmd+Shift+X`).

### Option 2: Install via Command Line
```bash
code --install-extension MiConvert.miconvert-image-tools
```

### Option 3: Manual .vsix Install
1. Download the `.vsix` file from [GitHub Releases](https://github.com/huuhuybn/MiConvert-Image-Resize-Visual-Studio-Extend/releases)
2. In VS Code: `Ctrl+Shift+P` → `Extensions: Install from VSIX...`

---

## ✨ Features

### 🔄 Universal Image Convert Engine
Convert between all major image formats with full quality control.

| From | To | Options |
|---|---|---|
| PNG | JPG, WebP, AVIF | Quality, background color |
| JPG | PNG, WebP, AVIF | Quality |
| WebP | PNG, JPG, AVIF | Quality, lossless |
| AVIF | PNG, JPG, WebP | Quality, lossless |
| SVG | PNG, WebP, AVIF | DPI, quality |

### 📐 Smart Resize Engine
| Mode | Description |
|---|---|
| 25% / 50% / 75% | Quick percentage resize |
| Custom Width | Set exact width, auto height |
| Custom Height | Set exact height, auto width |
| Custom W × H | Set both dimensions |
| Max Dimension | Limit the largest side |
| Fit Modes | contain, cover, fill, inside, outside |

### 📦 Batch Folder Processing
Right-click any folder in VS Code Explorer:
- **MiConvert: Batch Resize Images**
- **MiConvert: Batch Convert Images**

Features:
- ✅ Recursive subfolder processing
- ✅ Filter by format (PNG only, JPG only, all)
- ✅ Real-time progress: `Processing 18/42: image.png`
- ✅ Rich summary with savings:
```
✔ 128 files processed | Saved 34.2 MB (62%) | Time: 4.2s
```

### 🔍 Before/After Compare Panel (WOW Feature!)
After converting an image, an interactive WebView panel opens with:
- 🎚️ **Drag slider** to compare original vs converted
- 📊 **Stats bar** showing size before/after, % saved, resolution
- 🌙 **Dark theme aware** — matches your VS Code theme

### 🔤 Base64 Encode / Decode
**Encode**: Right-click any image → choose output:
- 📋 Copy to Clipboard
- 📄 Create .txt file
- ✏️ Insert into current editor

**Decode**: Paste or select Base64 in editor → decode to image file

### ✂️ SVG Inline Optimizer
Open any SVG file → `Cmd+Shift+P` → `MiConvert: Optimize SVG in Editor`
- Removes comments, metadata, editor attributes
- Collapses whitespace
- Shows before/after size instantly
- No external dependency

### 📊 Activity Bar Panel
A dedicated **MiConvert Tools** sidebar in VS Code with:
- ⚡ Quick Actions (Resize, Convert, Base64, SVG)
- 📦 Batch Tools
- 📋 History (last 20 operations)
- ⚙️ Saved Presets

### 📋 Command History & Presets
- **History**: Last 50 operations saved automatically with timestamps
- **Presets**: Save your favorite settings (e.g., "PNG→WebP q80") and re-run with 1 click
- **Export**: Export presets as JSON

### 🤖 Auto-Optimize on Save
Enable in settings:
- **PNG → WebP** auto-conversion on save
- **SVG** auto-optimization on save

Your extension becomes a background optimization tool!

---

## 🚀 All Commands

| Command | Trigger |
|---|---|
| `MiConvert: Resize Image` | Right-click image / `Cmd+Shift+P` |
| `MiConvert: Convert Image Format` | Right-click image / `Cmd+Shift+P` |
| `MiConvert: Encode to Base64` | Right-click image / `Cmd+Shift+P` |
| `MiConvert: Decode Base64 to File` | `Cmd+Shift+P` |
| `MiConvert: Batch Resize Images` | Right-click folder |
| `MiConvert: Batch Convert Images` | Right-click folder |
| `MiConvert: Optimize SVG in Editor` | `Cmd+Shift+P` |
| `MiConvert: Show History` | `Cmd+Shift+P` |
| `MiConvert: Run Preset` | `Cmd+Shift+P` |

---

## ⚙️ Settings

| Setting | Default | Description |
|---|---|---|
| `miconvert.overwriteOriginal` | `false` | Overwrite source file instead of creating new |
| `miconvert.defaultQuality` | `80` | JPG/WebP/AVIF quality (1-100) |
| `miconvert.outputSuffix` | `"-converted"` | Suffix for output filenames |
| `miconvert.maintainAspectRatio` | `true` | Keep aspect ratio when resizing |
| `miconvert.batchRecursive` | `true` | Process subfolders in batch |
| `miconvert.showCompareAfterConvert` | `true` | Open compare panel after convert |
| `miconvert.autoOptimizeOnSave` | `false` | Auto-optimize on save |
| `miconvert.defaultResizeMode` | `"contain"` | Resize fit mode |

---

## 🏗️ Project Architecture

```
src/
├── extension.ts                  # Entry point
├── commands/
│   ├── resizeCommand.ts          # Resize image
│   ├── convertCommand.ts         # Convert format
│   ├── encodeCommand.ts          # Base64 encode
│   ├── decodeCommand.ts          # Base64 decode
│   ├── batchCommand.ts           # Batch resize & convert
│   └── svgOptimizeCommand.ts     # SVG optimizer
├── core/
│   ├── imageProcessor.ts         # Sharp-based engine
│   ├── base64Processor.ts        # Encode/decode
│   ├── batchProcessor.ts         # Folder scan & batch ops
│   └── svgProcessor.ts           # SVG minify
├── webview/
│   └── comparePanel.ts           # Before/after slider
├── views/
│   └── activityBarProvider.ts    # Sidebar panel
└── utils/
    ├── fileUtils.ts              # Path & size helpers
    ├── logger.ts                 # Output channel
    ├── historyManager.ts         # Command history
    └── presetManager.ts          # Saved presets
```

---

## 🔒 Privacy & Security

- ✅ **100% local processing** — no files leave your machine
- ✅ **No tracking, no analytics, no telemetry**
- ✅ **No internet connection required**
- ✅ **No cloud processing**
- ✅ **Open source** — MIT License

---

## 🛠️ Development

```bash
# Clone the repository
git clone https://github.com/huuhuybn/MiConvert-Image-Resize-Visual-Studio-Extend.git
cd MiConvert-Image-Resize-Visual-Studio-Extend

# Install dependencies
npm install

# Compile
npm run compile

# Watch mode
npm run watch

# Test in VS Code
# Press F5 to launch Extension Development Host
```

---

## 🌍 Multilingual Descriptions

### 🇬🇧 English
The ultimate all-in-one image toolkit for VS Code. Resize, convert formats (PNG, JPG, WebP, AVIF, SVG), batch process folders, before/after compare slider, Base64 encode/decode, SVG optimizer — 100% offline, no cloud, no tracking. Features activity bar panel, command history, presets, and auto-optimize on save.

### 🇻🇳 Tiếng Việt
Bộ công cụ hình ảnh toàn diện cho VS Code. Thay đổi kích thước, chuyển đổi định dạng (PNG, JPG, WebP, AVIF, SVG), xử lý hàng loạt thư mục, thanh trượt so sánh trước/sau, mã hóa/giải mã Base64, tối ưu SVG — hoàn toàn ngoại tuyến, không theo dõi, không đám mây. Tích hợp bảng điều khiển sidebar, lịch sử lệnh, preset và tự động tối ưu khi lưu.

### 🇨🇳 中文 (Chinese)
VS Code 的终极图像工具包。调整大小、转换格式（PNG、JPG、WebP、AVIF、SVG）、批量处理文件夹、前后对比滑块、Base64 编码/解码、SVG 优化器 — 100% 本地处理，无云端，无追踪。包含活动栏面板、命令历史、预设和保存时自动优化。

### 🇯🇵 日本語 (Japanese)
VS Code 用の究極の画像ツールキット。リサイズ、フォーマット変換（PNG、JPG、WebP、AVIF、SVG）、フォルダ一括処理、ビフォー/アフター比較スライダー、Base64 エンコード/デコード、SVG 最適化 — 完全オフライン、クラウドなし、トラッキングなし。アクティビティバーパネル、コマンド履歴、プリセット、保存時自動最適化機能搭載。

### 🇰🇷 한국어 (Korean)
VS Code를 위한 올인원 이미지 도구. 크기 조정, 형식 변환(PNG, JPG, WebP, AVIF, SVG), 폴더 일괄 처리, 전후 비교 슬라이더, Base64 인코딩/디코딩, SVG 최적화 — 100% 로컬 처리, 클라우드 없음, 추적 없음. 활동 바 패널, 명령 기록, 프리셋, 저장 시 자동 최적화 포함.

### 🇪🇸 Español (Spanish)
Kit de herramientas de imagen definitivo para VS Code. Redimensionar, convertir formatos (PNG, JPG, WebP, AVIF, SVG), procesamiento por lotes de carpetas, comparación antes/después con deslizador, codificación/decodificación Base64, optimizador SVG — 100% local, sin nube, sin seguimiento. Con panel de barra de actividad, historial de comandos, presets y optimización automática al guardar.

### 🇫🇷 Français (French)
La boîte à outils image ultime pour VS Code. Redimensionner, convertir les formats (PNG, JPG, WebP, AVIF, SVG), traitement par lots de dossiers, comparaison avant/après avec curseur, encodage/décodage Base64, optimiseur SVG — 100% local, sans cloud, sans suivi. Avec panneau de barre d'activité, historique des commandes, presets et optimisation automatique à l'enregistrement.

### 🇩🇪 Deutsch (German)
Das ultimative Bild-Toolkit für VS Code. Größe ändern, Formate konvertieren (PNG, JPG, WebP, AVIF, SVG), Ordner-Stapelverarbeitung, Vorher/Nachher-Vergleich mit Schieberegler, Base64-Kodierung/Dekodierung, SVG-Optimierer — 100% lokal, ohne Cloud, ohne Tracking. Mit Aktivitätsleisten-Panel, Befehlsverlauf, Presets und automatischer Optimierung beim Speichern.

### 🇵🇹 Português (Portuguese)
Kit de ferramentas de imagem definitivo para VS Code. Redimensionar, converter formatos (PNG, JPG, WebP, AVIF, SVG), processamento em lote de pastas, comparação antes/depois com controle deslizante, codificação/decodificação Base64, otimizador SVG — 100% local, sem nuvem, sem rastreamento. Com painel de barra de atividade, histórico de comandos, presets e otimização automática ao salvar.

### 🇷🇺 Русский (Russian)
Универсальный набор инструментов для работы с изображениями в VS Code. Изменение размера, конвертация форматов (PNG, JPG, WebP, AVIF, SVG), пакетная обработка папок, сравнение до/после со слайдером, кодирование/декодирование Base64, оптимизация SVG — 100% локально, без облака, без отслеживания. С панелью активности, историей команд, пресетами и автооптимизацией при сохранении.

### 🇮🇹 Italiano (Italian)
Toolkit di immagini definitivo per VS Code. Ridimensionare, convertire formati (PNG, JPG, WebP, AVIF, SVG), elaborazione batch delle cartelle, confronto prima/dopo con slider, codifica/decodifica Base64, ottimizzatore SVG — 100% locale, senza cloud, senza tracciamento. Con pannello barra attività, cronologia comandi, preset e ottimizzazione automatica al salvataggio.

### 🇮🇩 Bahasa Indonesia
Perangkat gambar lengkap untuk VS Code. Ubah ukuran, konversi format (PNG, JPG, WebP, AVIF, SVG), pemrosesan batch folder, perbandingan sebelum/sesudah dengan slider, encoding/decoding Base64, pengoptimal SVG — 100% lokal, tanpa cloud, tanpa pelacakan. Dengan panel panel aktivitas, riwayat perintah, preset, dan optimisasi otomatis saat menyimpan.

### 🇹🇭 ภาษาไทย (Thai)
เครื่องมือรูปภาพครบวงจรสำหรับ VS Code ปรับขนาด แปลงรูปแบบ (PNG, JPG, WebP, AVIF, SVG) ประมวลผลโฟลเดอร์แบบกลุ่ม เปรียบเทียบก่อน/หลังด้วยสไลเดอร์ เข้ารหัส/ถอดรหัส Base64 ปรับแต่ง SVG — ประมวลผลในเครื่อง 100% ไม่มีคลาวด์ ไม่มีการติดตาม พร้อมแผงแถบกิจกรรม ประวัติคำสั่ง พรีเซ็ต และปรับแต่งอัตโนมัติเมื่อบันทึก

### 🇮🇳 हिन्दी (Hindi)
VS Code के लिए अंतिम छवि टूलकिट। आकार बदलें, प्रारूप परिवर्तित करें (PNG, JPG, WebP, AVIF, SVG), फ़ोल्डरों का बैच प्रोसेसिंग, पहले/बाद तुलना स्लाइडर, Base64 एन्कोडिंग/डिकोडिंग, SVG ऑप्टिमाइज़र — 100% स्थानीय, कोई क्लाउड नहीं, कोई ट्रैकिंग नहीं। एक्टिविटी बार पैनल, कमांड हिस्ट्री, प्रीसेट और सेव करते समय ऑटो-ऑप्टिमाइज़ के साथ।

### 🇸🇦 العربية (Arabic)
مجموعة أدوات الصور النهائية لـ VS Code. تغيير الحجم، تحويل الصيغ (PNG، JPG، WebP، AVIF، SVG)، معالجة دفعية للمجلدات، مقارنة قبل/بعد بشريط تمرير، ترميز/فك ترميز Base64، محسّن SVG — معالجة محلية 100%، بدون سحابة، بدون تتبع. مع لوحة شريط النشاط، سجل الأوامر، الإعدادات المسبقة والتحسين التلقائي عند الحفظ.

### 🇹🇷 Türkçe (Turkish)
VS Code için nihai görüntü araç seti. Yeniden boyutlandırma, format dönüştürme (PNG, JPG, WebP, AVIF, SVG), klasör toplu işleme, öncesi/sonrası karşılaştırma kaydırıcısı, Base64 kodlama/çözme, SVG optimize edici — %100 yerel, bulut yok, izleme yok. Etkinlik çubuğu paneli, komut geçmişi, ön ayarlar ve kayıtta otomatik optimizasyon ile.

### 🇳🇱 Nederlands (Dutch)
De ultieme afbeeldingstools voor VS Code. Formaat wijzigen, formaten converteren (PNG, JPG, WebP, AVIF, SVG), batchverwerking van mappen, voor/na vergelijking met schuifregelaar, Base64 coderen/decoderen, SVG optimizer — 100% lokaal, geen cloud, geen tracking. Met activiteitenbalk paneel, opdrachtgeschiedenis, voorinstellingen en automatische optimalisatie bij opslaan.

### 🇵🇱 Polski (Polish)
Kompletny zestaw narzędzi do obrazów dla VS Code. Zmiana rozmiaru, konwersja formatów (PNG, JPG, WebP, AVIF, SVG), przetwarzanie wsadowe folderów, porównanie przed/po z suwakiem, kodowanie/dekodowanie Base64, optymalizator SVG — 100% lokalnie, bez chmury, bez śledzenia. Z panelem paska aktywności, historią poleceń, presetami i automatyczną optymalizacją przy zapisie.

### 🇺🇦 Українська (Ukrainian)
Найкращий набір інструментів для зображень у VS Code. Зміна розміру, конвертація форматів (PNG, JPG, WebP, AVIF, SVG), пакетна обробка папок, порівняння до/після зі слайдером, кодування/декодування Base64, оптимізатор SVG — 100% локально, без хмари, без відстеження. З панеллю активності, історією команд, пресетами та автооптимізацією при збереженні.

### 🇨🇿 Čeština (Czech)
Kompletní sada nástrojů pro obrázky ve VS Code. Změna velikosti, konverze formátů (PNG, JPG, WebP, AVIF, SVG), dávkové zpracování složek, porovnání před/po s posuvníkem, kódování/dekódování Base64, SVG optimalizátor — 100% lokální, bez cloudu, bez sledování. S panelem aktivit, historií příkazů, předvolbami a automatickou optimalizací při ukládání.

### 🇸🇪 Svenska (Swedish)
Det ultimata bildverktygspaketet för VS Code. Ändra storlek, konvertera format (PNG, JPG, WebP, AVIF, SVG), batchbearbetning av mappar, jämförelse före/efter med reglage, Base64-kodning/avkodning, SVG-optimerare — 100% lokalt, inget moln, ingen spårning. Med aktivitetsfältspanel, kommandohistorik, förinställningar och automatisk optimering vid sparning.

---

## 📞 Contact & Support

| Channel | Link |
|---|---|
| 🌐 **Website** | [miconvert.com](https://miconvert.com?utm_source=vscode&utm_medium=readme&utm_campaign=vscode-image-tools) |
| 📞 **Contact** | [miconvert.com/en/contact](https://miconvert.com/en/contact?utm_source=vscode&utm_medium=readme&utm_campaign=vscode-image-tools) |
| 🐛 **Bug Reports** | [GitHub Issues](https://github.com/huuhuybn/MiConvert-Image-Resize-Visual-Studio-Extend/issues) |
| 📧 **Email** | support@miconvert.com |
| 📦 **VS Code Marketplace** | [Install Extension](https://marketplace.visualstudio.com/items?itemName=MiConvert.miconvert-image-tools) |

---

## 🔗 MiConvert Ecosystem

| Product | Description | Link |
|---|---|---|
| 🌐 **MiConvert Web** | Online file converter | [miconvert.com](https://miconvert.com?utm_source=vscode&utm_medium=readme&utm_campaign=vscode-image-tools) |
| 🖼️ **Image Tools** (this) | VS Code image toolkit | [Marketplace](https://marketplace.visualstudio.com/items?itemName=MiConvert.miconvert-image-tools) |
| 🎯 **Icon Generator** | App icon generator for iOS, Android, Web | [Marketplace](https://marketplace.visualstudio.com/items?itemName=MiConvert.miconvert-icon-generator) |
| 🧩 **Browser Extension** | Quick format conversion from browser | [Chrome](https://chromewebstore.google.com) / [Firefox](https://addons.mozilla.org) |

---

## ❓ FAQ

**Q: Does this extension send my images to any server?**
A: No. All processing happens 100% locally on your machine. No internet connection required.

**Q: What image formats are supported?**
A: PNG, JPG/JPEG, WebP, AVIF, SVG for resize/convert. Additionally GIF, BMP, ICO for Base64 encoding.

**Q: Can I batch process an entire project?**
A: Yes! Right-click any folder in the Explorer → "MiConvert: Batch Convert" or "MiConvert: Batch Resize".

**Q: How do I enable auto-optimize on save?**
A: Settings → search "miconvert" → enable "Auto Optimize On Save". PNG files will be auto-converted to WebP.

**Q: Is there a file size limit?**
A: No hard limit. Processing is done locally via Sharp (C++ native) so even large images (8K+) are handled efficiently.

---

## 📄 License

[MIT License](LICENSE) — free and open source.

---

<p align="center">
  Part of the <a href="https://miconvert.com?utm_source=vscode&utm_medium=readme&utm_campaign=vscode-image-tools">MiConvert Developer Tools</a> ecosystem.<br>
  Made with ❤️ for developers worldwide.
</p>
