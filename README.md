# THẾ GIỚI TU TIÊN — IMMORTAL CULTIVATION WORLD

Game 3D thế giới mở thể loại tiên hiệp chạy trực tiếp trên trình duyệt, xây bằng **Three.js + Vite**. Mô hình 3D dùng **GLB thật** (KayKit CC0 + mẫu GLB khác), hiệu ứng/particle tổng hợp runtime — không hard-code hình khối cho nhà cửa, đảo, thiên nhiên.

> File này là **tài liệu tổng duy nhất** của dự án: thống kê toàn bộ chức năng + tiến độ. Không có file md phụ.

## Chạy game

```bash
npm install
npm run dev        # mở http://localhost:5173
npm run build      # bản production trong dist/
npm run preview    # chạy thử bản build
```

## Điều khiển

| Phím | Hành động |
|---|---|
| Chuột trái | Click đất: đi tới điểm click · Click địch: tự đi tới rồi đánh |
| WASD / mũi tên | Di chuyển (huỷ điểm đến đang đi) |
| Kéo chuột trái hoặc phải | Xoay camera 360° quanh nhân vật (thả nhanh chuột trái = click đi/đánh) |
| Lăn chuột | Zoom |
| Space | Nhảy / bay lên khi ngự kiếm |
| Shift | Chạy nhanh |
| Chuột trái | Tấn công thường (combo 3 đòn) — click địch thì tự đi tới và đánh liên tiếp |
| 1 – 8 | Kỹ năng (Kiếm Khí, Chấn Sơn, Hỏa Cầu, Băng Long, Thiên Lôi, Phong Quyển, Khốn Long Trận, Thuấn Di) |
| Q | Né tránh / hạ thấp độ cao khi bay |
| E | Tương tác (NPC, rương, linh thảo, khoáng) |
| F | Ngự kiếm phi hành (từ Trúc Cơ) |
| T | Tọa thiền hồi khí huyết + linh lực |
| I / C / J / M | Túi đồ / Nhân vật / Nhiệm vụ / Bản đồ |
| ESC | Cài đặt, lưu game, về menu |

Máy cảm ứng: joystick trái để di chuyển, nút bên phải để đánh, kỹ năng, nhảy, né, bay, tương tác.

## Thống kê chức năng (toàn bộ hệ thống)

| Hệ thống | File | Nội dung | Trạng thái |
|---|---|---|---|
| Tạo nhân vật | `src/ui/creation.js` | Nam/nữ, 5 kiểu tóc, màu tóc/áo/nịt, 6 loại vũ khí, mô hình xoay 360° + tự demo đi/chạy/đánh/nhảy, đặt tên, xem chỉ số | Hoàn thành |
| Đăng nhập / tài khoản | `src/ui/login.js`, `src/systems/account.js` | Đăng ký, đăng nhập, mã xác thực, quên/đổi mật khẩu, avatar, đăng xuất, phiên chơi khách (guest) | Hoàn thành |
| 8 đảo tu tiên | `src/world/world.js`, `src/world/terrain.js` | Tân Thủ, Thanh Vân, Kiếm Tiên, Hỏa Diệm, Băng Phách, Long Cung, Ma Vực, Thiên Tùng — địa hình, khí trời, kiến trúc riêng | Hoàn thành |
| Bản đồ + dịch chuyển | `src/ui/mapPanel.js`, `src/main.js` | Bản đồ thế giới (M), cổng teleport giữa đảo, khóa theo cảnh giới, chế độ thử nghiệm mở khóa đủ đảo (ESC Cài đặt) | Hoàn thành |
| Thành phố GLB | `src/world/cityGlb.js` | Nhà cửa bằng model GLB, phố + quảng trường, stall chợ (lều/thùng gỗ/bao/giá vũ khí), giếng nước + đống rơm quanh plaza, prop quanh nhà (20 loại: thùng, thùng gỗ, pallet, gỗ, đá, xe cút kít, bao, lều, giá vũ khí, cầu, rào, sân khấu, giàn giáo, đền đổ nát, xô nước, bia bắn...) | Hoàn thành |
| Nhà đi vào được | `src/world/world.js`, `src/world/cityGlb.js` | Collision nội thất: tường AABB chừa cửa trước/sau, sàn bước được (platform), gác lửng + thang 6 bậc đi lên được, đồ nội thất GLB trong nhà | Hoàn thành |
| Tháp leo được | `src/world/world.js`, `src/world/cityGlb.js` | 10 bậc xoắn quanh tháp (mỗi bậc 1 platform bước lên), platform đỉnh tháp, thang GLB nghiêng tựa quanh tháp | Hoàn thành |
| Đảo bay GLB | `src/world/cityGlb.js` | Đảo lớn gắn model núi GLB + mây GLB bay cùng, đảo nhỏ instanced GLB núi/mây | Hoàn thành |
| Thiên nhiên GLB | `src/gfx/nature.js`, `src/world/cityGlb.js` | Cây/đá/sen GLB rải full map (instanced, tránh đường + nhà), chim + cáo GLB bay/chạy, chim linh (số cánh/storm) procedural | Hoàn thành |
| Thời tiết | `src/world/weather.js` | Nắng / mưa, chuyển theo giờ trong game | Hoàn thành |
| Nhân vật + di chuyển | `src/entities/player.js`, `src/core/input.js` | WASD + joystick, nhảy, chạy, né có i-frames, ngự kiếm (F) từ Trúc Cơ, tọa thiền (T) | Hoàn thành |
| Chiến đấu | `src/combat/combat.js` | Combo đánh thường 3 đòn, hitArc + areaDamage, tính sát thương theo chỉ số | Hoàn thành |
| 8 kỹ năng | `src/combat/skills.js` | 8 nhóm: kiếm/chưởng/hỏa/băng/lôi/phong/trận/thần thông, hiệu ứng particle 3D, hồi chiêu, tốn linh lực, khóa cảnh giới | Hoàn thành |
| Tu luyện | `src/systems/cultivation.js` | 10 cảnh giới (Luyện Khí → Tiên Nhân), 34 tầng, tăng tầng bằng linh nghiệm, đột phá cần đan dược + hiệu ứng | Hoàn thành |
| Thiên kiếp | `src/systems/tribulation.js` | Lôi kiếp khi đột phá lớn: sấm sét AoE, né hoặc chịu thương | Hoàn thành |
| Kẻ địch + AI | `src/entities/enemy.js` | 22 loại địch + 5 Boss (AI tuần tra – truy đuổi – cận chiến/từ xa – skill AoE), thanh máu boss riêng, hồi sinh 200s | Hoàn thành |
| NPC + hội thoại | `src/entities/npc.js` | 21 NPC: hội thoại, nhiệm vụ, cửa hàng | Hoàn thành |
| Nhiệm vụ | `src/systems/quests.js` | 10 nhiệm vụ (chuỗi chính + phụ), tự cấp sẵn theo cảnh giới/ngày, tracker realtime | Hoàn thành |
| Vật phẩm | `src/systems/items.js` | 50 loại: trang bị, đan dược, linh thảo, khoáng, rương | Hoàn thành |
| Kinh tế | `src/ui/hud.js`, `src/systems/items.js` | Linh thạch, mua/bán 10 cửa hàng, trang bị tăng chỉ số, đan buff | Hoàn thành |
| Chế tạo | `src/systems/crafting.js` | 16 công thức chế đan/trang bị từ nguyên liệu | Hoàn thành |
| Linh thú | `src/entities/pet.js` | 3 loài (Cửu Vĩ Linh Hồ, Thanh Vân Tiên Hạc, Bạch Hổ) — model GLB Fox + fallback, nuôi level, đói, buff cho chủ | Hoàn thành |
| Bí cảnh | `src/systems/secretRealm.js` | Vào bí cảnh theo đợt, quái + Thủ Vệ Boss, thưởng theo sóng | Hoàn thành |
| Chế độ ngày mới | `src/systems/progress.js` | Nhiệm vụ hằng ngày, điểm danh, thành tựu, nhật ký, thư viện địch đã gặp | Hoàn thành |
| Lưu game | `src/core/save.js` | Tự lưu 20s + thủ công ESC (localStorage), nhiều slot theo tài khoản | Hoàn thành |
| Âm thanh | `src/core/audio.js` | WebAudio tổng hợp: đánh, kỹ năng, nhặt, UI, môi trường | Hoàn thành |
| HUD + UI | `src/ui/hud.js`, `src/ui/menu.js`, `src/ui/tutorial.js` | HP/MP/XP, minimap realtime, tracker nhiệm vụ, thanh kỹ năng, hướng dẫn mới game, cài đặt chất lượng Thấp/Cao, touch UI (joystick + nút + panel mở được trên mobile) | Hoàn thành |
| Bản APK Android | `android/` (Capacitor), `capacitor.config.json` | Đóng gói web thành APK Android: `npm run build` → `npx cap sync android` → `cd android && gradlew.bat assembleDebug` (cần JDK 21 + Android SDK 37) | Hoàn thành |
| Tài nguyên GLB | `public/models/`, `src/core/assets.js`, `scripts/gltf2glb.mjs` | 74 file GLB theo folder, manifest 85 entry có fallback; converter gltf→glb nhúng texture; `scripts/check-models.mjs` kiểm tra manifest | Hoàn thành |
| Thử nghiệm 2 người | `vite.config.js`, `src/core/net.js` | Khi share port dev (devtunnel): bạn mở cùng URL vào chung thế giới — thấy nhau (avatar + tên + máu), đánh thường PvP nguyên sát thương (không trừ phòng thủ), đồng bộ vị trí 15Hz + đòn, badge "Thế giới chung · N người" trên HUD. Smoke test 2 trình duyệt headless: `node scripts/mp-smoke.mjs`. Chỉ có ở `npm run dev`; bản build/APK vẫn 1 người | Hoàn thành |

### Cấu trúc model GLB

```
public/models/
  buildings/   — nhà, chợ, trại, tháp, giếng, rơm, cầu, rào, sân khấu (16 GLB + texture nhúng)
  people/      — dân làng nam/nữ, lính (4 GLB)
  animals/     — cáo, flamingo, vẹt, cò (4 GLB)
  props/       — thùng, thùng gỗ, bao, lều, giá vũ khí, thang, cờ, xô, bia bắn... (21 GLB)
  islands/     — núi đồi cho đảo bay, mây (12 GLB)
  nature/      — cây, đá, sen, thủy sinh, cây đổ, cây lớn (18 GLB)
```

## Tiến độ dự án

**Tổng thể: ~88% bản chơi được một người.**

### Đã xong (chạy thật, đã test headless browser)

- Toàn bộ bảng chức năng phía trên — 43 file, gồm nhà đi vào được (tường + cửa + sàn + gác lửng + thang + nội thất GLB), tháp leo được (10 bậc xoắn + thang GLB + đỉnh tháp), giếng nước + đống rơm GLB.
- Toàn bộ map dùng model GLB: nhà, chợ, đảo bay núi + mây, thiên nhiên, dân làng, động vật.
- Build production pass, 0 lỗi console khi chơi, model check 85/85 entry hợp lệ (74 file GLB).

### Đang dở / hạn chế đã biết

- **Camera trong nhà nhìn xuyên tường** (backface cull của Three.js) — chấp nhận được với góc nhìn thứ 3.
- **Gác lửng dùng lưới pallet GLB** mô phỏng sàn — không phải model sàn gỗ riêng.
- **Hoạt ảnh nhân vật**: thủ tục (không xương GLTF) — đòn đánh đơn giản, không mô phỏng vải/tóc.
- **Boss hình thú lớn** (rồng, kỳ lân...) và **kiếm bay**: vẫn procedural — không tìm được GLB CC0 tương ứng (đã thử, chỉ KayKit có sẵn trong repo tải được nhanh).

### Chưa làm

- Tông môn sâu (gia nhập chỉ qua nhiệm vụ Chưởng Môn), bảng xếp hạng, nhiều người chơi.
- Nhạc nền file thật (đang tổng hợp WebAudio).

### Code không dùng

- `src/world2/` — bản thế giới thứ 2 thử nghiệm, không được import từ `main.js`, giữ lại làm tham khảo hoặc xóa sau.

## Kiến trúc mã nguồn

```
src/
  main.js            — ghép mọi hệ thống, game loop, camera, cổng, save
  core/              — engine (three), input, save (localStorage), audio (WebAudio), assets (GLB manifest)
  gfx/               — humanoid (xương + hoạt ảnh thủ tục), vfx (particle 3D), nature, modelview
  world/             — terrain, props, 8 đảo, weather, cityGlb
  entities/          — player, npc, enemy (AI), pet
  combat/            — hitArc/areaDamage, 8 kỹ năng
  systems/           — cultivation (10 cảnh giới), items, quests, crafting, secretRealm, tribulation, progress, account
  ui/                — hud, menu, login, creation, preview, mapPanel, tutorial
scripts/
  gltf2glb.mjs       — chuyển .gltf+.bin → .glb tự contain (texture nhúng)
  check-models.mjs   — kiểm tra manifest ↔ file GLB
```

## Phần còn thiếu / giới hạn

- Hiệu năng máy yếu chưa đo định lượng — có nút chất lượng Thấp/Cao trong ESC, nên chạy thử trên máy thật.
- Boss hồi sinh sau 200s; linh thảo/khoáng hồi sinh sau 45s khi rời và quay lại đảo.
- Đã kiểm thử qua build production + headless browser smoke test; chưa test đa thiết bị cảm ứng rộng.
