# Mod と統合

LeviLauncher は、単なる「基本ランチャー」にとどまらない Mod 関連のワークフローをサポートしています。

## 現在利用可能な機能

=== "Windows"

    - **リソースをインポート** ボタン、ファイルのドラッグ＆ドロップ、または LeviLauncher でファイルを開くことによる、Mod（`.mcmod`、`.zip`、単体の `.dll`）、ワールド、パック、LeviMC パッケージのインポート（[Mod とパッケージのインポート](#import-mods-and-packages)を参照）
    - インストール済み Mod の有効化または無効化
    - 不要になった Mod の削除
    - CurseForge の閲覧とパッケージの取得
    - [lip](https://github.com/LiteLDev/lip) 互換の内蔵パッケージマネージャーによる LeviMC パッケージ（lip が使う形式）のインストール
    - LeviLamina などのローダーワークフローとの連携

    ::: warning これは高度な領域です
    Mod、ローダー、パッケージ統合の互換性は、特に Minecraft プレビュー版（Preview）で頻繁に変わります。高度な機能として扱い、段階的にテストしてください。
    :::

=== "Android"

    - **LeviMC モッド** と **外部 Mod** のページ、および CurseForge のコンテンツの閲覧
    - `.so` ファイル、`.zip` の Mod パッケージ、`.levipack` / `.mcmod` パッケージ形式の Mod のインポート
    - lip 互換の内蔵パッケージマネージャーによる LeviMC パッケージのインストール（設定の **パッケージ管理**）
    - FPS Unlocker、FPS Display、CPS Display、Zoom、Auto Sprint などの内蔵モジュールの追加
    - ネイティブ Mod（`.so` ライブラリ）をゲームに読み込む
    - 分離したバージョンで Mod 環境を管理する

    ネイティブ Mod を作りたい場合は、チュートリアル [Your first Android native mod](https://levimc.org/tutorials/develop/first-android-mod/)（英語）に沿って進めてください。

## 推奨される Mod ワークフロー

1. クリーンな分離バージョンから始める。
2. Mod なしの状態でそのバージョンが正常に起動することを確認する。
3. Mod や変更は、一度に 1 つか少数ずつ追加する。
4. 変更のたびに起動を再テストする。
5. 大切なワールドは、いつでもバックアップを復元できる状態にしておく。

## Mod とパッケージのインポート <Badge platform="windows" /> {#import-mods-and-packages}

Mod ページとコンテンツページの **リソースをインポート** ボタンは、`.mcworld`、`.mcpack`、`.mcaddon`、`.mcmod`、`.zip`、`.toml`、`.dll`、フォルダーのどれでも受け付けます（ボタンのメニューの **ファイルを選択…** または **フォルダーを選択…**）。どちらかのページにファイルをドロップするか、これらのファイルを LeviLauncher で開いても同じです。ファイル選択ダイアログには **インポート可能なファイル** が表示され、`.zip` と `.dll` も含まれるため、**すべてのファイル (\*.\*)** を選ぶ必要はもうありません。

`.zip` やフォルダーは、LeviMC パッケージ（ルートに `lip.toml`）、Mod（Mod の `manifest.json`）、ワールド（`level.dat`）、パックの順に判定されます。LeviMC パッケージは必要なパッケージと一緒にインストールされ、`.toml` パッケージファイル単体では、すべてのファイルをダウンロードするパッケージがインストールされます。`tooth.json` しかないパッケージはインポートできなくなりました。

`.dll` をインポートすると **DLL Mod のマニフェストを入力** が開きます。**名前** と **バージョン** を入力し、**種類**（`preload-native` なら **ゲーム起動前にランチャーが読み込みます**、`native` なら **LeviLamina が読み込みます**）を選び、必要なら **作者** を入力します。書き込まれる `manifest.json` がプレビューに表示されます。

## CurseForge <Badge platform="windows" />

**リソースマーケット** カードの **CurseForge** には、CurseForge の Minecraft 統合版のワールド、アドオン、パック、スキンが表示されるので、ランチャーを離れずにコンテンツを探せます。

分離された GDK インスタンスでは、ファイルを（CurseForge のページから、または `curseforge install` で）インストールすると、必要なファイルと一緒にパッケージ `curseforge.com/<プロジェクト ID>` としてインストールされます。パッケージマネージャーが管理するため、更新やアンインストールができ（[コンテンツ管理](./content-management)の **すべてのパッケージ** を参照）、同じプロジェクトの別のファイルをインストールすると置き換わります。プロジェクトが 2 つのファイルとして同時に公開したビヘイビアパックとリソースパックは、1 つのパッケージとしてまとめてインストールされます。UWP インスタンスや分離していないインスタンス、1.26.0 までのゲーム向けのスキンパック、自動で選べないプレイヤープロファイルに入るワールドでは、これまでどおりファイルをダウンロードして管理なしでインポートします。

Mod は `curseforge.com/<プロジェクト ID>` に依存でき、`levilauncher://install/curseforge.com/<id>` リンクはランチャーでそのプロジェクトの CurseForge ページを開きます。

## LeviMC パッケージと LeviLamina <Badge platform="windows" />

LeviLauncher には [lip](https://github.com/LiteLDev/lip) 互換のパッケージマネージャーが内蔵されているため、lip や .NET ランタイムを別途インストールする必要はありません。lip の仕様に準拠しており、各バージョンのパッケージは `.lip/state.json` に記録され、パッケージ定義は `lip.toml` から読み込まれます（`tooth.json` のみの古いパッケージも引き続き使用できます）。以前のランチャーで LeviLamina や LIP パッケージをインストールしたバージョン（`tooth_lock.json`）は、最初のパッケージ操作時に自動移行されます。**ミラーソースを使用** がオンのときは、GitHub からのパッケージのダウンロードに[設定](./settings-personalization)の **GitHub プロキシ** が使われます。オフのときは GitHub に直接接続します（システムプロキシが設定されていればそれを経由します）。ランチャーに保存した GitHub プロキシ（設定、または `LeviLauncher.exe config set github-proxy <URL>`）はどちらの場合にも適用されます。lip 自身の `config.toml` はランチャーでは読み込まれません。ダウンロードしたパッケージはランチャーの `Cache\Packages` フォルダーにキャッシュされ、**キャッシュを削除** で空にできます。

lip v0.40 以降、`lip.toml` と `.lip/state.json` の各エントリは、実行環境を `side`（`server` または `client`）と `platform`（`win-x64` などの .NET ランタイム識別子）で表します。lip v0.39 以前では、これらはそれぞれ `platform` と `runtime` と呼ばれていました。lip v0.39 以前や旧バージョンのランチャーが古いキーで書き込んだ `.lip/state.json` は、次のパッケージ操作の前に自動変換され、`platform` が `side` に、`runtime` が `platform` に書き換えられます。それでも lip が読み取れないファイルは、必要な修正内容を示すメッセージとともに拒否されます。その場合は、`platform` を `side` に、`runtime` を `platform` に手動で書き換えるか、そのバージョンのパッケージを再インストールしてください。

これらの統合機能は、パッケージやローダーを中心としたワークフローを使う上級ユーザーに適しています。

ベストプラクティス：

- まずは安定した正式版（Release）から始める
- リスクの高い要素を一度に複数変更しない
- 「最後に正常に動作した」バージョンの組み合わせを記録しておく

クライアントのバージョンに LeviLamina を追加するには、チュートリアル [Play with mods on Windows](https://levimc.org/tutorials/play/play-with-mods/)（英語）に沿って進めてください。

### リソースマーケットページ

**リソースマーケット** カードの **LeviMC** で開く **リソースマーケット** ページには、[levimc.org](https://levimc.org/mods/) の Mod のうち、Windows x64 のクライアント向けビルド（`side = "client"` かつ `platform = "win-x64"` のエントリ）があるものが表示されます。名前、ID、作者、タグ、説明で検索できるほか、関連度、人気、更新順、新着順（初回リリース）での並べ替えに対応しています。また、ゲームバージョン、LeviLamina バージョン、タグ（Modrinth の Mod カテゴリーである、ライブラリや経済などの推奨タグが先頭に並び、特定タグの除外も可能）、ライセンス（寛容型などの分類または SPDX ID）、依存関係、作者（Mod ページの **… の他の Mod**）で絞り込めます。Mod をインストールする際は、`client` バリアント、なければ既定のバリアント、それもなければクライアント向けビルドを含む最初のバリアントが選ばれます。Mod ページでは、これらのバリアントを手動で切り替えることもできます。levimc.org の Mod ページにある **Install with LeviLauncher** ボタンは `levilauncher://install/<mod id>[?version=<version>][&variant=<variant>]` 形式のリンクです。実行中の（または新しく起動した）ランチャーでその Mod を開き、指定のバージョンとバリアントをインストールできる状態にします。インスタンスを選んで確認するまでは何もインストールされません。一覧には Mod が対応するゲームバージョンのインスタンスだけが表示されます（該当がなければすべて）。そのバージョンに別のゲームバージョンが必要な場合は、新しいインスタンスの作成が提案されます。カタログにない Mod、SemVer でないバージョン、その他の操作へのリンクは拒否されます。

各 Mod にはダウンロード数、人気の数値（スター数とダウンロード数から levimc.org と同じ方法で計算）、最終更新からの経過時間が表示されます。CurseForge の Mod は同じカードの **CurseForge** から開く別のページにあり、これらと混在することはありません。

## ネイティブ Mod <Badge platform="android" />

ネイティブ Mod はゲームのプロセス内でネイティブコードを実行します。信頼できる配布元の Mod のみをインストールし、まずは分離したバージョンで試してください。

自作する場合は、チュートリアル [Your first Android native mod](https://levimc.org/tutorials/develop/first-android-mod/)（英語）に沿って進めてください。

## Mod 追加後にエラーが発生した場合

- 直前に追加した Mod をまず無効にする
- 正常に動作していた直前の状態と比較する
- これ以上テストを続ける前に、大切なワールドを移動またはバックアップする
- その後、[更新とトラブルシューティング](./update-troubleshooting) を参照する
