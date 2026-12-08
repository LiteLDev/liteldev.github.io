package modpack

// The archive of the pictures of develop/export-modpack-from-levilauncher.md, step 3: the instance "Survival" of
// the pictures of the export dialog, exported by LeviLauncher's own code (BuildPlan, Write) with the defaults of the
// dialog and the description of the page's command line.

import (
	"context"
	"os"
	"testing"

	"github.com/liteldev/LeviLauncher/internal/pkgcore/pkgmodel"
)

func TestShotsArchive(t *testing.T) {
	root := t.TempDir()
	data := "Minecraft Bedrock/Users/Shared/games/com.mojang/"
	worlds := "Minecraft Bedrock/Users/1234567890/games/com.mojang/minecraftWorlds/"
	write(t, root, "mods/LeviLamina/LeviLamina.dll", "dll")
	write(t, root, "mods/LeviOptimize/LeviOptimize.dll", "dll")
	write(t, root, "mods/LeviOptimize/config/config.json", `{"version":1}`)
	write(t, root, "mods/Arke/Arke.dll", "dll")
	write(t, root, data+"resource_packs/cf507188/manifest.json", `{"header":{"name":"Faithful 32x","version":[1,0,0]}}`)
	write(t, root, data+"resource_packs/cf1394686/manifest.json", `{"header":{"name":"Pack","version":[1,0,0]}}`)
	write(t, root, data+"behavior_packs/cf627557/manifest.json", `{"header":{"name":"Pack","version":[1,0,0]}}`)
	write(t, root, worlds+"Kq3vYwAAAAA=/level.dat", "lvl")
	write(t, root, worlds+"Kq3vYwAAAAA=/levelname.txt", "Survival World\n")
	write(t, root, worlds+"pW1cZQAAAAA=/level.dat", "lvl")
	write(t, root, worlds+"pW1cZQAAAAA=/levelname.txt", "Skyblock\n")
	src := Source{
		InstanceDir: root,
		Lock: &pkgmodel.LockFile{Packages: []pkgmodel.LockedPackage{
			locked("github.com/LiteLDev/LeviLamina", "", "26.60.13", "github.com/LiteLDev/LeviLamina", true, "mods/LeviLamina/LeviLamina.dll"),
			locked("github.com/LiteLDev/LeviOptimize", "", "0.18.0", "github.com/LiteLDev/LeviOptimize", true, "mods/LeviOptimize/LeviOptimize.dll"),
			locked("github.com/LiteLDev/Arke", "", "0.1.9", "github.com/LiteLDev/Arke", true, "mods/Arke/Arke.dll"),
			locked("curseforge.com/507188", "", "8887989.0.0", "curseforge.com/507188", true, data+"resource_packs/cf507188/manifest.json"),
			locked("curseforge.com/1394686", "", "7282191.0.0", "curseforge.com/1394686", true, data+"resource_packs/cf1394686/manifest.json"),
			locked("curseforge.com/627557", "", "10018745.0.0", "curseforge.com/627557", true, data+"behavior_packs/cf627557/manifest.json"),
		}},
		Platform:      "win-x64",
		ResourcePacks: root + "/" + data + "resource_packs",
		BehaviorPacks: root + "/" + data + "behavior_packs",
		WorldsDir:     root + "/" + worlds,
	}
	plan, err := BuildPlan(src)
	if err != nil {
		t.Fatal(err)
	}
	out, err := os.Create(os.Getenv("SHOTS_ZIP"))
	if err != nil {
		t.Fatal(err)
	}
	defer out.Close()
	meta := Meta{ID: "modpack.local/survival", Version: "1.0.0", Name: "Survival", Description: "My survival modpack"}
	if err := plan.Write(context.Background(), src, nil, meta, out, func(int64, int64) {}); err != nil {
		t.Fatal(err)
	}
}
