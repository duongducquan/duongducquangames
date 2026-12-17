# THẾ GIỚI TU TIÊN — IMMORTAL CULTIVATION WORLD

Game 3D thế giới mở thể loại tiên hiệp chạy trực tiếp trên trình duyệt, xây bằng **Three.js + Vite**, 100% tài nguyên thủ tục (không cần tải model, texture hay file âm thanh).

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
| WASD / mũi tên | Di chuyển |
| Chuột | Xoay camera (nhấp màn hình để khóa chuột) |
| Lăn chuột | Zoom |
| Space | Nhảy / bay lên khi ngự kiếm |
| Shift | Chạy nhanh |
| Chuột trái | Tấn công thường (combo 3 đòn) |
| 1 – 8 | Kỹ năng (Kiếm Khí, Chấn Sơn, Hỏa Cầu, Băng Long, Thiên Lôi, Phong Quyển, Khốn Long Trận, Thuấn Di) |
| Q | Né tránh / hạ thấp độ cao khi bay |
| E | Tương tác (NPC, rương, linh thảo, khoáng) |
| F | Ngự kiếm phi hành (từ Trúc Cơ) |
| T | Tọa thiền hồi khí huyết + linh lực |
| I / C / J / M | Túi đồ / Nhân vật / Nhiệm vụ / Bản đồ |
| ESC | Cài đặt, lưu game, về menu |

Máy cảm ứng: joystick trái để di chuyển, nút bên phải để đánh, kỹ năng, nhảy, né, bay, tương tác.

## Nội dung đã hoạt động

- **Tạo nhân vật**: nam/nữ, 5 kiểu tóc, màu tóc/áo/nịt, 6 loại vũ khí hiển thị, mô hình 3D xoay 360° bằng chuột, đặt tên, xem chỉ số khởi đầu.
- **8 đảo tiên** với địa hình, khí trời, cây cối, kiến trúc riêng: Tân Thủ, Thanh Vân, Kiếm Tiên, Hỏa Diệm, Băng Phách, Long Cung, Ma Vực, Thiên Cung.
- **Chiến đấu thời gian thực**: combo đánh thường 3 đòn, 8 kỹ năng theo 8 nhóm (kiếm/chưởng/hỏa/băng/lôi/phong/trận/thần thông) với hiệu ứng particle 3D, hồi chiêu, tốn linh lực, giới hạn cảnh giới.
- **Tu luyện 10 cảnh giới** (Luyện Khí → Tiên Nhân): tăng tầng bằng linh nghiệm, đột phá cần đan dược, hiệu ứng đột phá, chỉ số tăng theo cảnh giới.
- **18+ loại yêu thú và 5 Boss** có AI tuần tra – truy đuổi – đánh cận chiến/từ xa – skill AoE, thanh máu boss riêng, hồi sinh sau khi chết.
- **17 NPC** với hội thoại, nhiệm vụ chính 8 chuỗi + 2 nhiệm vụ phụ, 8 cửa hàng, thu thập linh thảo/khoáng, rương bí ẩn.
- **Kinh tế**: linh thạch, mua/bán trang bị – đan dược, trang bị vũ khí/giáp tăng chỉ số, đan buff sát thương.
- **Ngự kiếm phi hành** (F) từ Trúc Cơ, tọa thiền (T), né tránh (Q) có i-frames.
- **Lưu tự động** mỗi 20 giây + lưu thủ công trong ESC (localStorage).
- **Cổng dịch chuyển** giữa các đảo, khóa theo cảnh giới, xem bản đồ thế giới (M).
- Âm thanh tổng hợp WebAudio cho mọi hành động; HUD đầy đủ: HP/MP/XP, minimap realtime, tracker nhiệm vụ, thanh kỹ năng, joystick cảm ứng.

## Kiến trúc mã nguồn

```
src/
  main.js            — ghép mọi hệ thống, game loop, camera, cổng, save
  core/              — engine (three), input, save (localStorage), audio (WebAudio)
  gfx/               — humanoid (xương + hoạt ảnh thủ tục), vfx (particle 3D)
  world/             — terrain, props (kiến trúc/cây/đá thủ tục), 8 đảo
  entities/          — player, npc, enemy (AI)
  combat/            — hitArc/areaDamage, 8 kỹ năng
  systems/           — cultivation (10 cảnh giới), items, quests
  ui/                — hud, menu, creation (tạo nhân vật), preview (đài 3D)
```

## Phần còn thiếu / giới hạn

- Hoạt ảnh nhân vật là thủ tục (không xương GLTF): các đòn đánh đơn giản hóa, không có mô phỏng vải/tóc.
- Chưa có hệ thống tông môn deep (gia nhập chỉ qua nhiệm vụ Chưởng Môn), chưa có bảng xếp hạng hay đa người chơi.
- Boss hồi sinh sau 200s; linh thảo/khoáng hồi sinh sau 45s khi rời và quay lại đảo.
- Đã kiểm thử qua build production; nên chạy thử trên trình duyệt thật để tinh chỉnh hiệu năng máy yếu (có nút chất lượng Thấp/Cao trong ESC).
