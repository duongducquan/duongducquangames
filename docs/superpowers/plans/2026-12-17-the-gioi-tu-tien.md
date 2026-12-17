# THẾ GIỚI TU TIÊN — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (inline, task-by-task).

**Goal:** Game 3D mở trên trình duyệt: chọn nhân vật, khám phá 8 đảo tiên, chiến đấu thời gian thực với kỹ năng VFX, tu luyện 10 cảnh giới, nhiệm vụ/túi đồ/shop, lưu tiến trình.

**Architecture:** Three.js + Vite, toàn bộ asset sinh thủ tục (không GLTF/texture ngoài). Nhân vật = rig Object3D bones + AnimationClip sinh code. Đảo = heightfield noise + biome; props instanced; entity chỉ active ở đảo hiện tại. UI = DOM overlay. Save = localStorage.

**Tech Stack:** Vite 5, three (npm), JS ESM, WebAudio (SFX tổng hợp), CanvasTexture. Không Rapier (vật lý kinematic tự viết: heightfield + gravity).

**Spec:** Prompt user (8 đảo, 10 cảnh giới, 8 nhóm kỹ năng, điều khiển WASD, HUD tiên hiệp, save, mobile).

## Global Constraints
- Tất cả file trong `D:\TheGioiGames`. Không asset nhị phân; mọi hình = geometry/canvas.
- Không lỗi console nghiêm trọng; `npm run build` phải pass.
- Tiếng Việt cho UI/tên; code comment tối thiểu.

## File map (chốt tên/interface)
- `package.json`, `vite.config.js`, `index.html`, `src/style.css`
- `src/core/engine.js` — `engine` singleton: scene/camera/renderer/sun/hemi, `onTick(cb)`, `setSky(top,bot,fog)`
- `src/core/input.js` — `input`: `down/pressed(code)`, `endFrame()`, `mouseDX/DY`, `touch{mx,my,attack,dodge,jump,skill,interact}`
- `src/core/save.js` — `saveGame(obj)`, `loadGame()`, `clearSave()`
- `src/core/audio.js` — `sfx(name)` tổng hợp WebAudio
- `src/gfx/humanoid.js` — `buildHumanoid(opts) -> {group, bones, mixer, clips, view:AnimView}`; `AnimView.play(name, fade)`
- `src/gfx/vfx.js` — `vfx.spawn*`: particles/ring/beam/projectile/slash/lightning/formation/pillar, `update(dt)`
- `src/world/terrain.js` — `makeIsland(def) -> {group, heightAt(x,z), def}`; biome palette, noise seed
- `src/world/props.js` — tree/rock/lantern/pagoda/gate/statue/crystal/herb/ore builders
- `src/world/world.js` — `world.build(scene)`, `heightAt(x,z)`, `switchTo(key)`, portals + interactables, visibility theo đảo
- `src/entities/entity.js` — base Entity (hp/mp/pos/yaw, takeDamage/die)
- `src/entities/player.js` — di chuyển/nhảy/dodge(F? Alt)/bay F/nhảy cont + combo LMB + skill 1-8 + E tương tác
- `src/entities/npc.js` — NPC + nameplate; def theo đảo
- `src/entities/enemy.js` — AI wander/chase/attack/boss slam; respawn
- `src/combat/skills.js` — `SKILLS[8]` (Kiếm/Chưởng/Hỏa/Băng/Lôi/Phong/Trận/Thần thông), exec + VFX
- `src/combat/combat.js` — hitArc/areaDamage/applyDamage/drops/xp
- `src/systems/cultivation.js` — REALMS[10], xpNeed, statsFor, breakthrough
- `src/systems/items.js` — ITEMS ~24, inventory ops, shop buy/sell, use
- `src/systems/quests.js` — QUESTS (8 main + side), hooks onKill/onCollect/onTalk/turn-in
- `src/ui/hud.js` — bars/minimap/skillbar/panels (túi,trang bị,NV,tu luyện,map,cài đặt)/dialogue/shop/toast/damage numbers/touch controls
- `src/ui/creation.js` — màn chọn nhân vật 3D (giới tính, tóc, màu, vũ khí, tên)
- `src/ui/menu.js` — title + continue + settings
- `src/main.js` — `game` object, state machine boot→title→creation→playing, loop, autosave

## Island defs (chốt)
key/name: tantu Tân Thủ(lv1-3, trúc+làng) / thanhvan Thanh Vân(4-8, tông môn sương) / kiemtien Kiếm Tiên(9-13, kiếm trận) / hoadiem Hỏa Diệm(14-18, núi lửa, boss Hỏa Kỳ Lân) / bangphach Băng Phách(19-23, cung băng, boss Băng Giao) / longcung Long Cung(24-28, thủy cung san hô, boss Xi Phu Vương) / mavuc Ma Vực(29-33, boss Ma Quân) / thientung Thiên Cung(34+, boss Thiên Tướng → kết thúc). Portal req realm: [0,0,1,2,3,4,5,6]. Cắm cổng tới đảo trước/sau.

## Review Focus
- heightAt khớp mesh地形 (dùng cùng hàm noise) — test: player không chìm/lơ lửng.
- Portal req chặn đúng realm thiếu, toast báo.
- Boss chết → quest credit + không respawn tức thời.
- Save/load khôi phục đủ: realm, đồ, quest, vị trí.
- Mobile touch không chặn desktop.

## Tasks
1. Scaffold + core (engine/input/save/audio) + menu title + build pass.
2. humanoid + animations + creation screen hoàn chỉnh.
3. terrain/props/world 8 đảo + player controller + camera + minimap data.
4. enemy/npc/combat/skills/VFX.
5. systems: cultivation/items/quests.
6. HUD đầy đủ + dialogue/shop + touch.
7. Save/load, polish, README, verify build + dev, commits.

Ruling: chạy native inline (user đã bảo "làm tiếp"), không hỏi lại giữa các task.
