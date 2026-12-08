# 教程

每篇教程都从一台干净的电脑开始，最终做出一个可用的成果——带模组的游戏、带模组的服务器、整合包，或是你的第一个模组。想深入了解时，再去各项目文档查看指南和参考。

## 游玩

- [用 LeviLauncher 开始游玩](play/get-started.md)——在 Windows、macOS 或 Android 上安装 LeviLauncher，配置游戏实例并启动 Minecraft 基岩版。
- [安装并游玩模组](play/install-mods.md)——在 Windows、macOS 或 Android 上通过 LeviLauncher 安装并启动 Minecraft 基岩版模组。
- [安装并开启光影](play/shaders.md)——在 Windows 上使用 LeviLauncher 和 Arke 从 CurseForge 安装 Java 版光影包。
- [添加行为包和资源包](play/add-ons.md)——向 LeviLauncher 实例添加行为包或资源包，并在世界中启用。
- [导入自定义地图](play/worlds.md)——将自定义地图导入 LeviLauncher，在游戏中打开，并导出备份。
- [安装并游玩整合包](play/modpacks.md)——从资源市场或 .zip 文件将整合包安装为可直接游玩的 LeviLauncher 实例。

## 开服

- [用 lip 搭建服务器](server/first-server.md)——安装 lip，用 lip 的图形界面装好带 LeviLamina 的 Bedrock Dedicated Server 并启动。
- [用命令行开服](server/command-line.md)——用 lip 命令完成同样的操作，适合编写脚本和在远程机器上使用。
- [用 Docker 运行服务器](server/docker.md)——在容器中运行 LeviLamina，将世界保存在数据卷里；宿主机无需安装 lip 和 Wine。
- [安装并管理模组](server/install-mods.md)——在资源市场中查找模组，并用 lip 安装、更新和移除。
- [让朋友连上服务器](server/let-friends-join.md)——先在家里的网络中连接，再通过互联网连接，有无公网 IP 均可。
- [用整合包开服](server/use-a-modpack.md)——使用 lip 从整合包搭建、运行和更新 Bedrock Dedicated Server。

## 创作

- [编写并构建 C++ 模组](develop/first-mod.md)——用官方模板创建 C++ 模组，在电脑上构建，并在游戏中运行。
- [用 lip 发布模组](develop/publish-a-package.md)——将模组做成 lip 包，让任何人只需一条命令就能安装。
- [用 lip 制作整合包](develop/make-a-modpack.md)——编写整合包的 lip.toml，打包行为包、资源包、地图或配置文件，用 lip 在本地测试并准备发布。
- [导出 LeviLauncher 整合包](develop/export-modpack-from-levilauncher.md)——将配置好的 LeviLauncher 实例导出为可分享的整合包 .zip，进行测试并发布到资源市场。
- [结合 CurseForge 与 LeviMC 制作整合包](develop/mix-curseforge-and-levimc.md)——在一个整合包中结合资源市场的 LeviLamina 模组与 CurseForge 的附加包、资源与行为包或地图。

## 自动化

- [用 Be.D.D. 驱动游戏客户端](automate/bedd.md)——让 Minecraft 基岩版在后台运行，由你编写的脚本驱动。
- [编写 bedboo 机器人](automate/first-bedboo-bot.md)——一个用 JavaScript 编写的机器人，能加入你的服务器、聊天并走到你身边。
- [用 Be.D.D. 测试模组](automate/test-a-mod-with-bedd.md)——编写 PowerShell 脚本，在 Be.D.D. 中安装你的客户端模组，并用 bedboo 脚本验证其行为。
- [运行生存智能体](automate/survival-agent.md)——在 Bedrock Dedicated Server 上运行由脚本驱动的 bedboo 生存智能体，并查看其运行报告。
