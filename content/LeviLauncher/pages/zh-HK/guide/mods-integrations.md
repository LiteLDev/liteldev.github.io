# 模組與整合

LeviLauncher 支援超出「基礎啟動器」範圍的模組工作流程。

## 當前可用功能

=== "Windows"

    - 透過 **匯入資源** 按鈕、拖放檔案或用 LeviLauncher 開啟檔案，匯入模組（`.mcmod`、`.zip` 或單個 `.dll`）、世界、資源包與 LeviMC 套件（詳見[匯入模組與套件](#import-mods-and-packages)）
    - 啟用或停用已安裝的模組
    - 刪除不再需要的模組
    - 瀏覽並取得 CurseForge 上的資源
    - 使用相容 [lip](https://github.com/LiteLDev/lip) 的內建套件管理器安裝 LeviMC 套件（lip 使用的格式）
    - 配合 LeviLamina 等載入器的工作流程

    ::: warning 這是進階區域
    模組、載入器與套件安裝整合的相容性往往變化較快，在 Minecraft 預覽版（Preview）上尤其如此。請將此處視為進階功能，並逐步測試。
    :::

=== "Android"

    - 瀏覽 **LeviMC** 與 **External Mods** 頁面，以及 CurseForge 內容
    - 匯入 `.so` 檔案、`.zip` 模組包或 `.levipack` / `.mcmod` 套件形式的模組
    - 使用相容 lip 的內建套件管理器安裝 LeviMC 套件（設定中的 **Package Management**）
    - 加入 FPS Unlocker、FPS Display、CPS Display、Zoom、Auto Sprint 等內建模組
    - 向遊戲載入原生模組（`.so` 程式庫）
    - 在隔離版本中維護帶模組的環境

    想開發原生模組？請跟隨教學[你的第一個模組](https://levimc.org/zh-Hant/tutorials/develop/first-mod/?platform=android)。

## 建議的模組工作流程

1. 從一個乾淨的隔離版本開始。
2. 先確認該版本在未裝模組時能正常啟動。
3. 一次只加入一個模組或一小批改動。
4. 每次改動後都重新測試能否啟動。
5. 為重要世界始終保留備份路徑。

## 匯入模組與套件 <Badge platform="windows" /> {#import-mods-and-packages}

在模組頁面與內容頁面上，**匯入資源** 按鈕可以匯入任何資源：`.mcworld`、`.mcpack`、`.mcaddon`、`.mcmod`、`.zip`、`.toml`、`.dll` 或資料夾（按鈕選單中的 **選擇檔案…** 或 **選擇資料夾…**）。把檔案拖放到這兩個頁面上，或用 LeviLauncher 開啟這些檔案，效果相同。檔案對話框預設列出 **可匯入的檔案**，其中已包含 `.zip` 與 `.dll`，不必再選擇 **所有檔案 (\*.\*)**。

`.zip` 或資料夾會依序被識別為：LeviMC 套件（根目錄有 `lip.toml`）、模組（有模組的 `manifest.json`）、世界（有 `level.dat`）或資源包。LeviMC 套件會連同所需的套件一起安裝；單獨的 `.toml` 套件檔會安裝一個所有檔案都需下載的套件。只有 `tooth.json` 的套件不再能匯入。

匯入 `.dll` 時會開啟 **填寫 DLL 模組清單**：填寫 **名稱** 與 **版本**，選擇 **類型**（**由啟動器在遊戲啟動前載入**，即 `preload-native`；或 **由 LeviLamina 載入**，即 `native`），**作者** 可選填。預覽會顯示將要寫入的 `manifest.json`。

## CurseForge <Badge platform="windows" />

**資源中心** 卡片上的 **CurseForge** 會列出 CurseForge 上的 Minecraft 基岩版世界、附加元件、資源包與外觀，毋須離開啟動器即可尋找內容。

在隔離的 GDK 實例上，安裝某個檔案（從其 CurseForge 頁面，或使用 `curseforge install`）時，會把它連同所需的檔案安裝為套件 `curseforge.com/<專案 ID>`。套件管理器會追蹤它，因此可以更新與解除安裝（詳見[內容管理](./content-management)中的 **所有套件**）；安裝同一專案的另一個檔案會取代它。專案以兩個檔案同時發布的行為包與資源包，會合併為一個套件一起安裝。在 UWP 實例與未開啟隔離的實例上，以及 1.26.0 及更早版本遊戲的外觀包、需要放入無法自動選定之玩家設定檔的世界，檔案仍會先下載再匯入，不會被追蹤。

模組可以相依 `curseforge.com/<專案 ID>`；`levimc://install/curseforge.com/<id>?side=client` 連結會在啟動器中開啟該專案的 CurseForge 頁面。

## LeviMC 套件與 LeviLamina <Badge platform="windows" />

LeviLauncher 內置相容 [lip](https://github.com/LiteLDev/lip) 的套件管理器，毋須另外安裝 lip 或 .NET 執行階段。其運作方式遵循 lip：每個版本的套件記錄在 `.lip/state.json` 中，套件資訊則從 `lip.toml` 讀取（僅有 `tooth.json` 的舊套件仍可使用）。曾用舊版啟動器安裝過 LeviLamina 或 LIP 套件的版本（`tooth_lock.json`），會在第一次執行套件操作時自動遷移。開啟 **使用鏡像來源** 時，從 GitHub 下載套件會經過[設定](./settings-personalization)中的 **GitHub 代理**；否則直接連線 GitHub（若已設定系統代理，則經過系統代理）。無論哪種情況，在啟動器中儲存的 GitHub 代理（在設定中，或透過 `LeviLauncher.exe config set github-proxy <URL>`）都會生效；啟動器不會讀取 lip 自己的 `config.toml`。下載的套件快取在啟動器的 `Cache\Packages` 資料夾中，**清理快取** 可將其清空。

自 lip v0.40 起，`lip.toml` 與 `.lip/state.json` 中的每個項目都以 `side`（`server` 或 `client`）和 `platform`（.NET 執行階段識別碼，例如 `win-x64`）標示執行位置；lip v0.39 及更早版本則稱之為 `platform` 和 `runtime`。由 lip v0.39 及更早版本或舊版啟動器寫入、仍沿用舊鍵名的 `.lip/state.json`，會在下一次套件操作前自動轉換，將 `platform` 改名為 `side`、`runtime` 改名為 `platform`。lip 仍無法讀取的檔案會被拒絕，並提示所需的修改：將 `platform` 改名為 `side`、將 `runtime` 改名為 `platform`，或重新安裝該版本的套件。

這類整合較適合習慣以套件或載入器管理模組的進階用戶。

最佳做法：

- 先從穩定的正式版（Release）開始
- 避免一次變動多個高風險因素
- 記下「最後一次成功運作」的版本組合

若要為用戶端版本加入 LeviLamina，請跟隨教學[用模組遊玩](https://levimc.org/zh-Hant/tutorials/play/install-mods/?platform=windows)。

### LeviMC 頁面

**資源中心** 卡片上的 **LeviMC** 會開啟 **LeviMC** 頁面，它會列出 [levimc.org](https://levimc.org/zh-Hant/mods/) 上提供 Windows x64 用戶端建置的模組（即含有 `side = "client"` 且 `platform = "win-x64"` 項目的模組）。你可按名稱、ID、作者、標籤或簡介搜尋；按相關性、熱度、最近更新或最新發布（首次發布）排序；並按遊戲版本、LeviLamina 版本、標籤（推薦標籤即 Modrinth 的模組分類，如前置庫、經濟，置頂，亦可排除特定標籤）、授權條款（寬鬆等類別或 SPDX ID）、依賴項目，以及作者（模組頁面上的 **…的更多專案**）篩選。安裝模組時會優先選用 `client` 變體，若無則選預設變體，再無則選第一個提供用戶端建置的其他變體；你也可以在模組頁面中改選其他符合條件的變體。levimc.org 模組頁面上的 **用 LeviLauncher 安裝** 按鈕為 `levimc://install/<mod id>[?version=<version>][&variant=<variant>]&side=client` 連結：它會在正在執行的啟動器（或新開啟的啟動器）中開啟該模組，並準備好對應的版本與變體。在你選擇實例並確認之前不會安裝任何內容；清單只列出遊戲版本受該模組支援的實例（若沒有，則列出全部實例）。若所選版本需要其他遊戲版本，啟動器會提議為它新增實例。指向不在目錄中的模組、非 SemVer 版本或其他操作的連結會被拒絕。

每個模組都會顯示下載次數、熱度（由星標和下載次數算出，與 levimc.org 一致）以及距上次更新的時間。CurseForge 的模組位於同一卡片上 **CurseForge** 開啟的獨立頁面，不會與這些模組混在一起。

## 原生模組 <Badge platform="android" />

原生模組會在遊戲程序中執行原生程式碼。請只安裝來源可信的模組，並先在隔離版本中測試。

如欲自行開發，請跟隨教學[你的第一個模組](https://levimc.org/zh-Hant/tutorials/develop/first-mod/?platform=android)。

## 如果加了模組後出錯

- 先停用最新加入的模組
- 與上一個正常運作的狀態比對
- 進一步測試前，先轉移或備份重要世界
- 接著參閱[更新與故障排查](./update-troubleshooting)
