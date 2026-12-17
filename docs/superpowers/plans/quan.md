# CODEX MASTER PROMPT – NÂNG CẤP GAME THẾ GIỚI TU TIÊN 6D

## 1. VAI TRÒ

Bạn là Senior Game Developer, 3D Technical Artist, Gameplay Engineer và Software Architect.

Nhiệm vụ của bạn là tiếp tục phát triển project game **THẾ GIỚI TU TIÊN – IMMORTAL CULTIVATION WORLD** đang có trong thư mục hiện tại.

Đây là nhiệm vụ nâng cấp source code hiện có, không phải tạo một project demo mới.

**Nguyên tắc bắt buộc:**
- Đọc và phân tích toàn bộ cấu trúc project trước khi sửa.
- Kiểm tra các tính năng đã có, đang hoạt động và còn thiếu.
- Không xóa tính năng đang hoạt động nếu không có lý do kỹ thuật.
- Không tự ý thay đổi công nghệ nền tảng.
- Không tạo nút bấm giả hoặc tính năng chỉ hiển thị giao diện.
- Không dùng hình khối đơn giản để giả làm mô hình nhân vật hoàn chỉnh.
- Tận dụng thư viện, tài nguyên và hệ thống đã có.
- Chia công việc thành từng giai đoạn, kiểm tra sau mỗi giai đoạn.

## 2. KIỂM TRA VÀ ĐÁNH GIÁ SOURCE CODE

Trước khi lập trình:

1. Đọc package.json và toàn bộ source code.
2. Kiểm tra cấu trúc thư mục.
3. Kiểm tra thư viện 3D và hệ thống vật lý.
4. Kiểm tra mô hình 3D, texture, animation và âm thanh.
5. Kiểm tra hệ thống camera và điều khiển.
6. Kiểm tra các đảo, địa hình và môi trường.
7. Kiểm tra hệ thống chiến đấu và kỹ năng.
8. Kiểm tra NPC, quái vật và nhiệm vụ.
9. Kiểm tra giao diện, túi đồ và lưu tiến trình.
10. Chạy thử game và ghi nhận lỗi.

Tạo bảng đánh giá:

| Hạng mục | Trạng thái |
|---|---|
| Hoạt động tốt | Giữ lại |
| Hoạt động một phần | Hoàn thiện |
| Chưa có | Phát triển |
| Có lỗi | Sửa chữa |
| Không cần thiết | Đề xuất loại bỏ |

Sau đó đưa ra kế hoạch nâng cấp theo mức độ ưu tiên.

## 3. NHÂN VẬT 3D CHUYÊN NGHIỆP

Hoàn thiện hệ thống nhân vật:

- Mô hình người nam và nữ có tỷ lệ cơ thể hợp lý.
- Gương mặt, tóc, mắt và trang phục cổ trang.
- Trang phục kiếm khách, đạo sĩ, tiên nhân và ma tu.
- Hỗ trợ nhiều bộ trang phục.
- Hệ thống xương nhân vật (Rigging).
- Animation Mixer.
- Chuyển động mượt giữa các hoạt ảnh.
- Hệ thống trang bị vũ khí.
- Hiệu ứng linh lực trên cơ thể.
- Tùy chỉnh ngoại hình nhân vật.

Các animation cần có:
- Idle.
- Walk.
- Run.
- Sprint.
- Jump.
- Fall.
- Land.
- Dodge.
- Attack.
- Skill.
- Hit.
- Death.
- Fly.
- Sword Flying.

Ưu tiên sử dụng mô hình GLB/GLTF có chất lượng tốt và animation thực tế. Nếu thiếu tài nguyên, hãy tạo hệ thống hỗ trợ nhập tài nguyên sau này, không giả vờ rằng mô hình đã hoàn chỉnh.

## 4. HỆ THỐNG CAMERA VÀ DI CHUYỂN

Hoàn thiện:

- Third-person camera.
- Camera xoay 360 độ.
- Camera theo nhân vật.
- Camera zoom.
- Chống xuyên địa hình.
- Khóa mục tiêu.
- Di chuyển theo hướng camera.
- Leo địa hình phù hợp.
- Nhảy và rơi.
- Né tránh.
- Bay và ngự kiếm.
- Tự động điều chỉnh camera khi chiến đấu.

Điều khiển phải phản hồi nhanh và ổn định.

## 5. HỆ THỐNG CHIẾN ĐẤU

Phát triển combat system hoàn chỉnh:

- Đánh thường liên hoàn.
- Combo nhiều đòn.
- Đánh trên không.
- Khóa mục tiêu.
- Né đòn.
- Phản công.
- Chặn đòn.
- Tính toán sát thương.
- Vùng va chạm.
- Hiệu ứng trúng đòn.
- Thanh máu đối thủ.
- Hệ thống Boss.
- Hệ thống mục tiêu và khoảng cách chiến đấu.

Không cho phép kỹ năng gây sát thương chỉ bằng cách nhấn nút mà không có kiểm tra mục tiêu, phạm vi hoặc trạng thái chiến đấu.

## 6. HỆ THỐNG KỸ NĂNG VÀ HIỆU ỨNG 3D

Phát triển VFX System riêng biệt.

Các nhóm kỹ năng:

**Kiếm pháp**
- Kiếm khí.
- Kiếm ảnh.
- Kiếm trận.
- Phi kiếm.
- Kiếm quang.
- Kiếm vũ.

**Hỏa hệ**
- Hỏa cầu.
- Hỏa long.
- Hỏa trận.
- Hỏa diệm hộ thể.

**Băng hệ**
- Băng tiễn.
- Băng trụ.
- Băng phong.
- Băng trận.

**Lôi hệ**
- Thiên lôi.
- Lôi điện.
- Lôi cầu.
- Lôi trận.

**Phong hệ**
- Phong nhận.
- Lốc xoáy.
- Phong bạo.

**Thần thông**
- Phân thân.
- Dịch chuyển.
- Hộ thể.
- Kết giới.
- Triệu hồi.

Mỗi kỹ năng cần có:
- Animation thi triển.
- Hiệu ứng particle 3D.
- Ánh sáng.
- Đường bay hoặc quỹ đạo.
- Vùng tác động.
- Va chạm.
- Sát thương.
- Thời gian hồi chiêu.
- Âm thanh.
- Hiệu ứng kết thúc.

Bổ sung hiệu ứng nâng cao:
- Bloom.
- Glow.
- Motion trail.
- Shockwave.
- Energy beam.
- Volumetric-style effects.
- Screen shake có kiểm soát.
- Camera impact.
- Dynamic lighting.

Tối ưu hiệu ứng để không gây tụt FPS nghiêm trọng.

## 7. HOÀN THIỆN HỆ THỐNG ĐẢO 6D

Xây dựng hệ thống thế giới gồm nhiều đảo có bản sắc riêng:

1. Đảo Tân Thủ.
2. Đảo Thanh Vân.
3. Đảo Kiếm Tiên.
4. Đảo Hỏa Diệm.
5. Đảo Băng Phách.
6. Đảo Long Cung.
7. Đảo Ma Vực.
8. Đảo Thiên Cung.
9. Bí cảnh Cổ Tiên.
10. Thượng Giới.

Mỗi đảo cần có:

- Địa hình riêng.
- Núi, sông, biển và thác nước.
- Cây cối và hệ sinh thái.
- Kiến trúc đặc trưng.
- Ánh sáng và thời tiết riêng.
- NPC.
- Quái vật.
- Boss.
- Nhiệm vụ.
- Rương báu.
- Vật phẩm.
- Bí mật khám phá.

Nâng cấp môi trường:
- Ngày và đêm.
- Bình minh và hoàng hôn.
- Mây và sương mù.
- Mưa và tuyết.
- Gió và chuyển động cây cối.
- Mặt nước phản chiếu.
- Thác nước.
- Chim và sinh vật môi trường.
- Hiệu ứng ánh sáng theo thời gian.

Các đảo phải được liên kết bằng hệ thống di chuyển, cổng dịch chuyển hoặc ngự kiếm.

Không tạo các đảo chỉ là những nền đất giống nhau. Mỗi đảo phải có thiết kế và trải nghiệm riêng.

## 8. HỆ THỐNG QUÁI VẬT VÀ BOSS

Tạo nhiều loại sinh vật:

- Yêu thú.
- Linh thú.
- Ma thú.
- Thần thú.
- Boss bí cảnh.
- Boss thế giới.

AI quái vật phải có:

- Tuần tra.
- Phát hiện người chơi.
- Đuổi theo.
- Tấn công.
- Né tránh.
- Nhận sát thương.
- Bỏ chạy khi cần thiết.
- Quay về khu vực ban đầu.
- Chết và rơi vật phẩm.

Boss có:
- Nhiều giai đoạn chiến đấu.
- Kỹ năng riêng.
- Thanh máu lớn.
- Hiệu ứng xuất hiện.
- Cơ chế chiến đấu đặc biệt.
- Phần thưởng sau khi đánh bại.

## 9. HỆ THỐNG TU LUYỆN VÀ ĐỘT PHÁ

Hoàn thiện cảnh giới:

Luyện Khí → Trúc Cơ → Kim Đan → Nguyên Anh → Hóa Thần → Luyện Hư → Hợp Thể → Đại Thừa → Độ Kiếp → Tiên Nhân.

Mỗi cảnh giới có:
- Cấp bậc.
- Kinh nghiệm.
- Linh lực.
- Điều kiện đột phá.
- Tài nguyên cần thiết.
- Thuộc tính tăng trưởng.
- Kỹ năng mở khóa.
- Hiệu ứng đột phá.

Tạo hiệu ứng đột phá:
- Pháp trận xuất hiện.
- Linh khí hội tụ.
- Ánh sáng bao quanh nhân vật.
- Sấm sét thiên kiếp.
- Hiệu ứng năng lượng.
- Hoạt ảnh hoàn thành đột phá.

## 10. HỆ THỐNG VẬT PHẨM VÀ TRANG BỊ

Phát triển:

- Túi đồ.
- Vũ khí.
- Kiếm.
- Giáp.
- Trang phục.
- Nhẫn.
- Pháp bảo.
- Linh thạch.
- Linh thảo.
- Đan dược.
- Nguyên liệu chế tạo.

Trang bị có:
- Độ hiếm.
- Cấp độ.
- Thuộc tính.
- Chỉ số cộng thêm.
- Hiệu ứng ngoại hình.
- Điều kiện sử dụng.

Có thể nâng cấp, cường hóa và tháo lắp trang bị.

## 11. HỆ THỐNG TÔNG MÔN VÀ NPC

- Tạo nhiều tông môn.
- Gia nhập tông môn.
- Hệ thống cấp bậc đệ tử.
- NPC chưởng môn.
- NPC trưởng lão.
- NPC thương nhân.
- NPC giao nhiệm vụ.
- Đối thoại.
- Nhiệm vụ chính.
- Nhiệm vụ phụ.
- Nhiệm vụ hằng ngày.
- Hệ thống phần thưởng.

NPC phải có vị trí, hành vi và khả năng tương tác thực tế.

## 12. HỆ THỐNG UI/UX

Hoàn thiện giao diện:

- Main Menu.
- Character Selection.
- Character Creation.
- Game HUD.
- Inventory.
- Character Status.
- Cultivation.
- Skill Tree.
- Quest Log.
- World Map.
- Minimap.
- Equipment.
- Settings.
- Loading Screen.
- Pause Menu.

Giao diện phải đồng nhất theo phong cách tiên hiệp cao cấp.

Bổ sung:
- Hiệu ứng mở và đóng cửa sổ.
- Tooltip.
- Thanh tiến trình.
- Thông báo vật phẩm.
- Thông báo hoàn thành nhiệm vụ.
- Thanh máu Boss.
- Hiệu ứng cảnh giới.
- Hỗ trợ độ phân giải khác nhau.

## 13. HỆ THỐNG ÂM THANH

Bổ sung:

- Nhạc nền theo từng đảo.
- Âm thanh môi trường.
- Tiếng gió.
- Tiếng nước.
- Âm thanh bước chân.
- Âm thanh kiếm va chạm.
- Âm thanh kỹ năng.
- Âm thanh quái vật.
- Âm thanh đột phá cảnh giới.
- Âm thanh giao diện.

Có tùy chỉnh âm lượng nhạc nền, hiệu ứng và môi trường.

## 14. HỆ THỐNG LƯU GAME

Tạo Save System:

- Lưu nhân vật.
- Lưu cấp độ.
- Lưu cảnh giới.
- Lưu kinh nghiệm.
- Lưu vật phẩm.
- Lưu trang bị.
- Lưu nhiệm vụ.
- Lưu vị trí.
- Lưu đảo đã mở khóa.
- Lưu tiến trình Boss.

Có thể tiếp tục chơi sau khi tải lại trang.

Kiểm tra dữ liệu đầu vào và có cơ chế xử lý dữ liệu lưu lỗi. Không lưu khóa bí mật hoặc thông tin nhạy cảm trong dữ liệu client.

## 15. TỐI ƯU HIỆU SUẤT

Ưu tiên máy tính phổ thông có RAM 16 GB.

Thực hiện:

- Level of Detail (LOD).
- Frustum Culling.
- Instanced Rendering.
- Texture Compression.
- Asset Streaming.
- Lazy Loading.
- Object Pooling.
- Giảm draw calls.
- Tối ưu particle.
- Giải phóng tài nguyên.
- Chia bản đồ thành khu vực.
- Chỉ tải tài nguyên cần thiết.
- Hạn chế tạo object liên tục trong game loop.

Không tải toàn bộ thế giới cùng lúc nếu không cần thiết.

## 16. KIỂM THỬ VÀ SỬA LỖI

Sau mỗi giai đoạn:

1. Chạy npm install nếu có thay đổi dependency.
2. Chạy npm run build.
3. Kiểm tra lỗi TypeScript/JavaScript.
4. Kiểm tra đường dẫn asset.
5. Kiểm tra lỗi tải mô hình.
6. Kiểm tra animation.
7. Kiểm tra camera.
8. Kiểm tra va chạm.
9. Kiểm tra kỹ năng.
10. Kiểm tra chuyển đảo.
11. Kiểm tra lưu và tải game.
12. Kiểm tra hiệu suất.

Không đánh dấu hoàn thành nếu chưa kiểm tra.

## 17. QUẢN LÝ TIẾN ĐỘ

Chia thành các giai đoạn:

- P0: Kiểm tra và sửa lỗi nền tảng.
- P1: Nhân vật 3D và hoạt ảnh.
- P2: Camera và điều khiển.
- P3: Chiến đấu và kỹ năng.
- P4: Hiệu ứng 3D.
- P5: Đảo và môi trường.
- P6: Quái vật và Boss.
- P7: Tu luyện và vật phẩm.
- P8: NPC và nhiệm vụ.
- P9: UI và âm thanh.
- P10: Save System.
- P11: Tối ưu và kiểm thử tổng thể.

Mỗi giai đoạn phải có:
- Danh sách file đã chỉnh sửa.
- Tính năng đã hoàn thành.
- Tính năng chưa hoàn thành.
- Lỗi đã sửa.
- Kết quả build.
- Hướng dẫn kiểm tra.

Nếu không thể hoàn thành toàn bộ trong một lần, hãy ưu tiên hoàn thành từng giai đoạn có thể chạy được. Không dừng lại sau khi chỉ viết kế hoạch.

## 18. YÊU CẦU CUỐI CÙNG

Hãy biến **THẾ GIỚI TU TIÊN** thành một game 3D thế giới mở có trải nghiệm thực tế:

- Có nhân vật nam và nữ.
- Có mô hình người và hoạt ảnh thực tế.
- Có chiến đấu thời gian thực.
- Có hàng loạt kỹ năng với hiệu ứng 3D.
- Có nhiều đảo tiên để khám phá.
- Có quái vật và Boss.
- Có tu luyện và đột phá cảnh giới.
- Có tông môn, NPC và nhiệm vụ.
- Có trang bị và vật phẩm.
- Có lưu tiến trình.
- Có đồ họa và âm thanh sống động.
- Có hiệu suất ổn định.

**BẮT ĐẦU NGAY:** Hãy kiểm tra source code hiện tại, xác định những thiếu sót thực tế, sau đó trực tiếp sửa code và phát triển theo thứ tự ưu tiên. Không chỉ trả lời bằng hướng dẫn hoặc ví dụ code rời rạc.
# GEMINI MASTER PROMPT – MỞ RỘNG HỆ THỐNG GAME THẾ GIỚI TU TIÊN

Bạn là đội ngũ phát triển game chuyên nghiệp. Hãy tiếp tục phát triển project hiện tại **THẾ GIỚI TU TIÊN – IMMORTAL CULTIVATION WORLD**.

Mục tiêu là bổ sung hệ thống giao diện, đăng nhập, tài khoản, tính năng tiện ích, hoạt động trong game và các hệ thống hỗ trợ người chơi.

Không tạo project mới. Không phá vỡ các tính năng đã hoàn thiện. Trước tiên hãy phân tích source code và tích hợp trực tiếp vào kiến trúc hiện tại.

# PHẦN 1. HỆ THỐNG ĐĂNG NHẬP VÀ TÀI KHOẢN

Thiết kế giao diện đăng nhập theo phong cách tiên hiệp cao cấp.

Các màn hình:

1. Màn hình chào mừng.
2. Đăng nhập.
3. Đăng ký tài khoản.
4. Quên mật khẩu.
5. Đặt lại mật khẩu.
6. Xác minh tài khoản.
7. Chọn nhân vật.
8. Tạo nhân vật mới.
9. Chọn máy chủ.
10. Màn hình tải vào thế giới.

Giao diện đăng nhập:
- Background núi tiên và biển mây 3D.
- Logo Thế Giới Tu Tiên.
- Hiệu ứng ánh sáng và linh khí.
- Form đăng nhập hiện đại.
- Hiệu ứng chuyển trang.
- Hỗ trợ desktop và mobile.
- Có thông báo lỗi và trạng thái loading.

Tài khoản:
- Tên đăng nhập hoặc email.
- Mật khẩu.
- Đăng xuất.
- Đổi mật khẩu.
- Hồ sơ người chơi.
- Avatar.
- Ngày tạo tài khoản.
- Danh sách nhân vật.
- Lịch sử đăng nhập.

Yêu cầu bảo mật:
- Không lưu mật khẩu dạng văn bản.
- Sử dụng backend xác thực khi triển khai online.
- Mật khẩu phải được hash an toàn.
- Có xác thực dữ liệu đầu vào.
- Có giới hạn thử đăng nhập.
- Không đặt secret key trong frontend.
- Không giả lập đăng nhập online nếu chưa có backend.

Nếu chưa có backend, xây dựng giao diện và lớp service có thể tích hợp API sau này. Chế độ khách chỉ được sử dụng cho bản thử nghiệm offline.

# PHẦN 2. GIAO DIỆN CHỌN MÁY CHỦ

Tạo hệ thống máy chủ:
- Tiên Giới 01.
- Tiên Giới 02.
- Ma Giới 01.
- Thần Giới 01.

Mỗi máy chủ hiển thị:
- Tên.
- Trạng thái kết nối.
- Số lượng người chơi nếu backend cung cấp.
- Ping nếu có thể đo.
- Trạng thái bảo trì.

Không tự tạo số lượng người chơi hoặc trạng thái online giả. Dữ liệu chưa có phải hiển thị rõ là chưa khả dụng.

# PHẦN 3. HỆ THỐNG HƯỚNG DẪN TÂN THỦ

Khi người chơi vào game lần đầu:

- Giới thiệu thế giới.
- Hướng dẫn di chuyển.
- Hướng dẫn camera.
- Hướng dẫn chiến đấu.
- Hướng dẫn sử dụng kỹ năng.
- Hướng dẫn tu luyện.
- Hướng dẫn nhận nhiệm vụ.
- Hướng dẫn mở bản đồ.

Có thể bỏ qua hướng dẫn và xem lại trong phần trợ giúp.

# PHẦN 4. HỆ THỐNG NHIỆM VỤ HẰNG NGÀY

Tạo bảng nhiệm vụ:

- Đăng nhập trò chơi.
- Khám phá khu vực mới.
- Thu thập linh thảo.
- Đánh bại yêu thú.
- Hoàn thành nhiệm vụ NPC.
- Tu luyện.
- Tham gia bí cảnh.

Mỗi nhiệm vụ có:
- Mục tiêu.
- Tiến độ.
- Phần thưởng.
- Trạng thái hoàn thành.
- Nút nhận thưởng.

Có hệ thống nhiệm vụ ngày và tuần. Với phiên bản offline, sử dụng thời gian thiết bị và ghi rõ giới hạn của chế độ này.

# PHẦN 5. HỆ THỐNG ĐIỂM DANH

Tạo giao diện điểm danh 7 ngày:

- Ngày 1: Linh thạch.
- Ngày 2: Đan dược.
- Ngày 3: Trang bị.
- Ngày 4: Nguyên liệu.
- Ngày 5: Pháp bảo.
- Ngày 6: Linh thạch cao cấp.
- Ngày 7: Rương phần thưởng.

Có hiệu ứng mở quà, thông báo nhận thưởng và lịch sử điểm danh.

Không cho phép nhận thưởng lặp lại do lỗi tải lại trang.

# PHẦN 6. HỆ THỐNG THÀNH TỰU

Tạo các nhóm thành tựu:

- Tu luyện.
- Chiến đấu.
- Khám phá.
- Thu thập.
- Boss.
- Tông môn.
- Nhiệm vụ.
- Trang bị.

Mỗi thành tựu có:
- Tên.
- Mô tả.
- Điều kiện.
- Tiến độ.
- Phần thưởng.
- Biểu tượng riêng.

# PHẦN 7. HỆ THỐNG BẢN ĐỒ VÀ ĐÁNH DẤU

Bổ sung:
- Bản đồ toàn thế giới.
- Bản đồ từng đảo.
- Vị trí người chơi.
- NPC.
- Boss.
- Tông môn.
- Bí cảnh.
- Cổng dịch chuyển.
- Đánh dấu vị trí yêu thích.
- Theo dõi nhiệm vụ.
- Lịch sử khu vực đã khám phá.

Có thể thu nhỏ, phóng to và di chuyển bản đồ.

# PHẦN 8. HỆ THỐNG THỜI TIẾT VÀ THỜI GIAN

Tạo chu kỳ:
- Sáng.
- Trưa.
- Chiều.
- Đêm.

Thời tiết:
- Nắng.
- Mưa.
- Sương mù.
- Tuyết.
- Bão.
- Sấm sét.

Mỗi đảo có thời tiết riêng. Thời tiết ảnh hưởng đến ánh sáng, âm thanh và hiệu ứng môi trường.

# PHẦN 9. HỆ THỐNG THƯ VIỆN VÀ SƯU TẦM

Tạo thư viện:
- Danh sách yêu thú.
- Danh sách Boss.
- Danh sách đảo.
- Danh sách linh thú.
- Danh sách vũ khí.
- Danh sách pháp bảo.
- Danh sách kỹ năng.
- Danh sách vật phẩm.

Khi khám phá được nội dung mới, thư viện tự cập nhật.

# PHẦN 10. HỆ THỐNG LINH THÚ

Cho phép:
- Mở khóa linh thú.
- Triệu hồi linh thú.
- Chăm sóc linh thú.
- Xem thông tin.
- Nâng cấp.
- Trang bị ngoại hình.
- Theo dõi linh thú đồng hành.

Linh thú có mô hình 3D, hoạt ảnh và hành vi cơ bản.

# PHẦN 11. HỆ THỐNG CƯỠI VÀ NGỰ KIẾM

Bổ sung phương tiện:
- Ngự kiếm.
- Linh thú cưỡi.
- Phi thuyền tiên giới.
- Phương tiện bay đặc biệt.

Có hoạt ảnh lên xuống phương tiện, điều khiển bay và camera phù hợp.

# PHẦN 12. HỆ THỐNG CHẾ TẠO

Cho phép:
- Thu thập nguyên liệu.
- Luyện đan.
- Rèn vũ khí.
- Chế tạo trang bị.
- Nâng cấp pháp bảo.
- Ghép vật phẩm.

Mỗi công thức cần có nguyên liệu và điều kiện thực tế trong dữ liệu game.

# PHẦN 13. HỆ THỐNG CÀI ĐẶT

Tạo bảng cài đặt:

- Chất lượng đồ họa.
- Độ phân giải.
- FPS giới hạn.
- Âm lượng nhạc.
- Âm lượng hiệu ứng.
- Độ nhạy camera.
- Độ nhạy chuột.
- Chế độ toàn màn hình.
- Điều khiển.
- Ngôn ngữ.

Có tùy chọn Low, Medium, High và Ultra nếu phần cứng hỗ trợ.

# PHẦN 14. HỆ THỐNG THÔNG BÁO

Tạo thông báo:
- Nhận vật phẩm.
- Hoàn thành nhiệm vụ.
- Tăng cấp.
- Đột phá cảnh giới.
- Mở khóa đảo.
- Đánh bại Boss.
- Mở khóa thành tựu.
- Lỗi kết nối.
- Lưu game thành công.

Thông báo có hiệu ứng nhưng không che khuất gameplay.

# PHẦN 15. HỆ THỐNG LỊCH SỬ VÀ NHẬT KÝ

Tạo nhật ký người chơi:
- Lịch sử nhiệm vụ.
- Lịch sử chiến đấu.
- Vật phẩm đã nhận.
- Boss đã đánh bại.
- Đảo đã khám phá.
- Cảnh giới đã đạt.
- Thành tựu đã mở khóa.

# PHẦN 16. HỆ THỐNG LƯU TRỮ VÀ ĐỒNG BỘ

Thiết kế kiến trúc:
- Local Save.
- Account Save.
- Character Save.
- Settings Save.
- World Progress Save.

Bản offline có thể sử dụng IndexedDB hoặc giải pháp lưu trữ phù hợp.

Bản online cần backend và cơ chế xác thực. Không để client tự quyết định phần thưởng hoặc dữ liệu quan trọng.

Có phiên bản dữ liệu lưu để hỗ trợ nâng cấp game mà không làm hỏng save cũ.

# PHẦN 17. GIAO DIỆN VÀ TRẢI NGHIỆM

Thiết kế toàn bộ UI theo phong cách:
- MMORPG tiên hiệp.
- Nền tối.
- Vàng kim.
- Xanh ngọc.
- Hiệu ứng kính trong suốt.
- Họa tiết cổ phong.
- Chuyển động mềm mại.
- Typography dễ đọc.

Các cửa sổ phải có cùng hệ thống thiết kế, không để mỗi màn hình một phong cách.

# PHẦN 18. KIẾN TRÚC CODE

Tách các module:
- AuthService.
- AccountService.
- ServerService.
- CharacterService.
- DailyQuestService.
- AchievementService.
- CheckInService.
- MapService.
- CollectionService.
- PetService.
- CraftingService.
- SettingsService.
- NotificationService.
- SaveService.

Ưu tiên tái sử dụng component và service. Không viết tất cả logic vào một file lớn.

# PHẦN 19. QUY TRÌNH LÀM VIỆC

Bước 1: Phân tích source code hiện tại.

Bước 2: Liệt kê chức năng đã có và chức năng còn thiếu.

Bước 3: Thiết kế kiến trúc tích hợp.

Bước 4: Phát triển đăng nhập và tài khoản.

Bước 5: Phát triển giao diện chọn máy chủ và nhân vật.

Bước 6: Phát triển nhiệm vụ, điểm danh và thành tựu.

Bước 7: Phát triển bản đồ, thư viện và linh thú.

Bước 8: Phát triển chế tạo, cài đặt và thông báo.

Bước 9: Hoàn thiện lưu trữ.

Bước 10: Kiểm thử và sửa lỗi.

Không chỉ viết kế hoạch. Hãy trực tiếp chỉnh sửa source code, tạo file cần thiết và chạy kiểm tra.

# PHẦN 20. TIÊU CHUẨN HOÀN THÀNH

Một tính năng chỉ được đánh dấu hoàn thành khi:
- Có giao diện.
- Có logic hoạt động.
- Có dữ liệu phù hợp.
- Có xử lý lỗi.
- Có thể kiểm thử.
- Không làm hỏng chức năng khác.

Sau mỗi giai đoạn, báo cáo file đã sửa, chức năng đã hoàn thành, lỗi còn tồn tại và kết quả build.

BẮT ĐẦU KIỂM TRA PROJECT HIỆN TẠI VÀ TRIỂN KHAI NGAY.
# MASTER PROMPT – THẾ GIỚI TU TIÊN
## ULTRA REALISTIC 3D WORLD & ASSET INTEGRATION

Bạn là đội ngũ phát triển game AAA chuyên nghiệp, bao gồm:
- Senior Three.js Developer.
- 3D Environment Artist.
- Character Artist.
- Technical Artist.
- Lighting Artist.
- Animation Engineer.
- Game Performance Engineer.

NHIỆM VỤ: Nâng cấp toàn bộ mô hình 3D của project hiện tại THẾ GIỚI TU TIÊN – IMMORTAL CULTIVATION WORLD lên chất lượng đồ họa chân thực, có chiều sâu, phong cách MMORPG tiên hiệp cao cấp.

## 1. NGUYÊN TẮC BẮT BUỘC

- Không tạo project mới.
- Không phá vỡ kiến trúc hiện tại.
- Không xóa các tính năng đã hoạt động.
- Phân tích source code trước khi chỉnh sửa.
- Tích hợp trực tiếp vào project hiện tại.
- Ưu tiên mô hình 3D chất lượng cao.
- Không sử dụng hình ảnh 2D để giả lập vật thể 3D.
- Không sử dụng mô hình khối hộp đơn giản làm vật thể chính.
- Không tạo vật thể vô hình hoặc mô hình lỗi.
- Không giả lập chất lượng đồ họa bằng những hiệu ứng không thực tế.

## 2. HỆ THỐNG MÔ HÌNH NHÂN VẬT

Tích hợp mô hình 3D:
- Nhân vật nam tiên hiệp.
- Nhân vật nữ tiên hiệp.
- Tiên nhân.
- Tu sĩ.
- Ma tu.
- NPC.
- Trưởng lão.
- Boss.
- Linh thú.

Yêu cầu:
- Mô hình nhân vật có cấu trúc giải phẫu hợp lý.
- Trang phục tiên hiệp chi tiết.
- Tóc có chuyển động.
- Vải có chuyển động tự nhiên.
- Khuôn mặt có biểu cảm.
- Có skeleton và rigging.
- Animation idle, walk, run, jump, attack, skill, hit, death.
- Có thể thay đổi trang phục, vũ khí và phụ kiện.

## 3. HỆ THỐNG MÔI TRƯỜNG 3D

Tạo thế giới tiên hiệp rộng lớn với:
- Núi tiên hùng vĩ.
- Đảo bay trên không.
- Thác nước nhiều tầng.
- Sông và hồ phản chiếu.
- Rừng trúc.
- Rừng cổ thụ.
- Hang động.
- Thung lũng.
- Biển mây.
- Cung điện.
- Thành trì.
- Tông môn.
- Bí cảnh.
- Cổng dịch chuyển.

Mỗi khu vực cần có mô hình 3D thực tế, vật liệu PBR, độ sâu không gian và chi tiết môi trường.

## 4. HỆ THỐNG VẬT THỂ 3D

Tích hợp:
- Kiếm tiên.
- Trường kiếm.
- Pháp trượng.
- Thương.
- Khiên.
- Pháp bảo.
- Linh thạch.
- Đan dược.
- Rương báu.
- Cây linh thảo.
- Đá quý.
- Công trình cổ phong.
- Đèn lồng.
- Cầu đá.
- Bàn luyện đan.

Mỗi vật thể cần có model, texture và kích thước hợp lý.

## 5. HỆ THỐNG LINH THÚ VÀ BOSS

Mô hình:
- Thanh Long.
- Bạch Hổ.
- Chu Tước.
- Huyền Vũ.
- Kỳ Lân.
- Phượng Hoàng.
- Giao Long.
- Cự Xà.
- Yêu thú rừng sâu.
- Boss cổ đại.

Yêu cầu:
- Mô hình 3D có hình dáng riêng.
- Rigging và animation.
- Chuyển động tự nhiên.
- Hoạt ảnh di chuyển, tấn công và nghỉ ngơi.
- Có hành vi AI cơ bản.
- Có thể tương tác với người chơi.

## 6. HỆ THỐNG ÁNH SÁNG VÀ VẬT LIỆU

Sử dụng:
- PBR Materials.
- Physically Correct Lighting.
- Environment Mapping.
- Shadow Mapping.
- Ambient Occlusion khi phù hợp.
- Tone Mapping.
- Bloom có kiểm soát.
- Volumetric Fog hoặc giải pháp thay thế phù hợp.
- Realistic Water.
- Sky Shader.
- Dynamic Lighting.

Vật liệu phải thể hiện được:
- Kim loại.
- Đá.
- Gỗ.
- Vải.
- Da.
- Nước.
- Băng.
- Pha lê.
- Ngọc.
- Ánh sáng linh khí.

Không lạm dụng Bloom hoặc ánh sáng neon.

## 7. HỆ THỐNG HIỆU ỨNG 3D

Tạo hiệu ứng:
- Linh khí bay.
- Sương mù.
- Mưa.
- Tuyết.
- Lá cây chuyển động.
- Cánh hoa bay.
- Thác nước.
- Sóng nước.
- Sấm sét.
- Ánh sáng mặt trời.
- Hiệu ứng đột phá cảnh giới.
- Hiệu ứng kỹ năng tiên pháp.

Các hiệu ứng phải hòa hợp với môi trường, không che khuất gameplay.

## 8. HỆ THỐNG CAMERA

- Third-person camera.
- Camera follow nhân vật.
- Camera collision.
- Camera zoom.
- Camera rotation.
- Camera khi chiến đấu.
- Camera khi cưỡi kiếm.
- Camera cinematic khi khám phá khu vực mới.

Chuyển động camera phải mượt, không rung giật và không xuyên địa hình.

## 9. NGUỒN ASSET 3D

Ưu tiên:
- Sketchfab: https://sketchfab.com/
- Poly Haven: https://polyhaven.com/
- Kenney: https://kenney.nl/assets
- Quaternius: https://quaternius.com/
- ambientCG: https://ambientcg.com/
- CGTrader: https://www.cgtrader.com/

Ưu tiên định dạng:
- GLB.
- glTF.
- KTX2.
- HDR.
- PNG.
- JPEG.

Chỉ sử dụng asset có giấy phép phù hợp. Không tải asset trái phép hoặc sử dụng tài nguyên không rõ nguồn gốc.

Không tự tạo URL asset giả. Nếu chưa có asset phù hợp, ghi rõ cần bổ sung tài nguyên.

## 10. TÍCH HỢP THREE.JS

- Sử dụng GLTFLoader.
- Sử dụng DRACOLoader nếu cần.
- Sử dụng KTX2Loader nếu cần.
- Quản lý Asset Manager.
- Có hệ thống loading progress.
- Cache mô hình.
- InstancedMesh cho vật thể lặp lại.
- Frustum Culling.
- LOD.
- Dispose tài nguyên đúng cách.
- Tối ưu Draw Calls.
- Tối ưu texture memory.

Không tải tất cả mô hình cùng lúc nếu gây quá tải.

## 11. CHẤT LƯỢNG ĐỒ HỌA

Thiết lập các mức:
- Low.
- Medium.
- High.
- Ultra.

Ưu tiên chạy tốt trên laptop phổ thông có RAM 16 GB và GPU tích hợp.

Tự động giảm chất lượng khi FPS thấp.

Không đánh đổi sự ổn định để lấy hiệu ứng đồ họa.

## 12. QUY TRÌNH TRIỂN KHAI

Bước 1: Đọc toàn bộ source code hiện tại.

Bước 2: Phân tích renderer, camera, scene, asset và animation.

Bước 3: Liệt kê toàn bộ mô hình hiện có.

Bước 4: Xác định mô hình cần thay thế hoặc bổ sung.

Bước 5: Xây dựng Asset Manager dùng chung.

Bước 6: Tích hợp mô hình nhân vật và môi trường.

Bước 7: Tích hợp linh thú, Boss và vật thể.

Bước 8: Tích hợp vật liệu PBR và ánh sáng.

Bước 9: Tích hợp animation và hiệu ứng.

Bước 10: Tối ưu hiệu năng.

Bước 11: Chạy game, kiểm tra lỗi và sửa lỗi.

## 13. TIÊU CHUẨN HOÀN THÀNH

Mỗi mô hình phải:
- Hiển thị đúng trong game.
- Có kích thước hợp lý.
- Có texture.
- Có vật liệu phù hợp.
- Không bị lỗi shader.
- Không bị mất texture.
- Không bị sai hướng.
- Không bị xuyên vật thể bất hợp lý.
- Không gây lỗi console.
- Không làm giảm hiệu năng nghiêm trọng.

Sau mỗi giai đoạn, báo cáo:
1. Asset đã tích hợp.
2. File đã tạo.
3. File đã sửa.
4. Kết quả kiểm tra.
5. FPS trước và sau nếu đo được.
6. Asset còn thiếu.
7. Lỗi còn tồn tại.

YÊU CẦU CUỐI CÙNG:

Không chỉ tạo hình minh họa hoặc viết kế hoạch. Hãy trực tiếp tích hợp mô hình 3D vào project hiện tại, bảo toàn gameplay cũ và kiểm tra kết quả chạy thực tế.

Mục tiêu: Xây dựng THẾ GIỚI TU TIÊN thành một thế giới MMORPG 3D tiên hiệp có chiều sâu, môi trường sống động, mô hình chi tiết và trải nghiệm đồ họa cao cấp.
# MASTER PROMPT: XÂY DỰNG THẾ GIỚI TU TIÊN 3D SIÊU CHÂN THỰC

Bạn là Senior Game Developer, 3D Technical Artist, Three.js Engineer và chuyên gia tối ưu đồ họa game.

Nhiệm vụ: Nâng cấp toàn bộ dự án game hiện tại thành một thế giới tu tiên 3D rộng lớn, đẹp, sống động, có chiều sâu hình ảnh, nhân vật nam/nữ, NPC, quái thú, tiên pháp, hiệu ứng chiến đấu, thời tiết và môi trường tương tác.

Tên game: THẾ GIỚI TU TIÊN – IMMORTAL CULTIVATION WORLD.

## 1. NGUYÊN TẮC BẮT BUỘC

- Không tạo dự án mới.
- Không xóa hoặc viết lại những tính năng đang hoạt động.
- Đọc và phân tích toàn bộ source code trước khi chỉnh sửa.
- Giữ nguyên công nghệ, cấu trúc và quy trình chạy hiện tại nếu không có lý do kỹ thuật cần thay đổi.
- Tích hợp trực tiếp vào dự án hiện có.
- Không dùng hình ảnh 2D giả làm mô hình 3D.
- Không dùng hình khối đơn giản để thay thế nhân vật thật khi đã có model phù hợp.
- Không tạo nút bấm hoặc tính năng chỉ để trang trí.
- Tất cả chức năng phải hoạt động và có kiểm tra thực tế.
- Không tự ý tạo URL tải tài nguyên không tồn tại.

## 2. NGUỒN MODEL 3D

Tìm kiếm, kiểm tra và sử dụng tài nguyên từ các nguồn:

### Nhân vật nam/nữ

1. Sketchfab: https://sketchfab.com/
2. Meshy: https://www.meshy.ai/
3. RenderHub: https://www.renderhub.com/
4. TurboSquid: https://www.turbosquid.com/
5. Free3D: https://free3d.com/
6. CGTrader: https://www.cgtrader.com/

Từ khóa tìm kiếm:
- Xianxia male character 3D.
- Xianxia female character 3D.
- Chinese immortal cultivator.
- Chinese fantasy warrior.
- Ancient Chinese hanfu character.
- Chinese fantasy swordsman.
- Chinese fantasy mage.
- Cultivation game character.
- Chinese fantasy NPC.

### Môi trường và cảnh vật

7. Poly Haven: https://polyhaven.com/
8. ambientCG: https://ambientcg.com/
9. Quaternius: https://quaternius.com/
10. Kenney: https://kenney.nl/assets

Tìm kiếm:
- Chinese ancient temple.
- Floating immortal island.
- Chinese fantasy mountain.
- Ancient Chinese palace.
- Fantasy forest.
- Waterfall.
- Cloud sea.
- Chinese fantasy village.
- Immortal cultivation sect.

### Hiệu ứng và tài nguyên bổ trợ

11. Mixamo: https://www.mixamo.com/
12. Three.js: https://threejs.org/
13. Three.js Examples: https://threejs.org/examples/
14. Khronos glTF Sample Assets: https://github.com/KhronosGroup/glTF-Sample-Assets
15. Blender: https://www.blender.org/

Tất cả model phải được kiểm tra giấy phép, quyền sử dụng, dung lượng, định dạng và khả năng tích hợp.

Ưu tiên GLB/GLTF, FBX, PBR texture và model có skeleton rig.

## 3. HỆ THỐNG NHÂN VẬT NAM VÀ NỮ

Tạo hệ thống lựa chọn nhân vật:

### Nhân vật nam
- Kiếm tu.
- Tiên tôn.
- Ma tu.
- Đạo sĩ.
- Pháp sư.
- Chiến tu.
- Tu sĩ cổ trang.

### Nhân vật nữ
- Tiên nữ.
- Kiếm tiên.
- Linh nữ.
- Pháp sư.
- Đan sư.
- Ma nữ.
- Tu sĩ cổ trang.

Mỗi nhân vật cần:
- Mô hình 3D toàn thân.
- Khuôn mặt có chi tiết.
- Trang phục cổ trang.
- Tóc và phụ kiện.
- Skeleton rig.
- Animation.
- Vật liệu PBR.
- Có thể thay đổi trang phục.
- Có thể trang bị vũ khí.
- Có thể thay đổi ngoại hình nếu model hỗ trợ.

Tạo giao diện Character Selection với nhân vật xoay 360 độ, camera zoom, ánh sáng studio và hiệu ứng chọn nhân vật.

## 4. ANIMATION NHÂN VẬT

Tích hợp các animation:
- Idle.
- Walk.
- Run.
- Jump.
- Fall.
- Landing.
- Attack.
- Heavy Attack.
- Skill Cast.
- Dodge.
- Block.
- Fly.
- Floating.
- Meditation.
- Sitting.
- Death.
- Victory.

Sử dụng AnimationMixer và blending để chuyển động mượt mà.

Không để nhân vật trượt chân, xuyên vật thể hoặc chuyển animation đột ngột.

## 5. HỆ THỐNG HIỆU ỨNG TIÊN PHÁP

Tạo hệ thống VFX 3D:

### Hiệu ứng kiếm
- Kiếm khí.
- Đường kiếm ánh sáng.
- Kiếm ảnh.
- Kiếm quang.
- Vòng sáng khi xuất kiếm.
- Vệt sáng khi vung kiếm.
- Hiệu ứng va chạm.
- Sóng năng lượng.

### Hiệu ứng tu luyện
- Linh khí xoay quanh cơ thể.
- Vòng pháp trận dưới chân.
- Ánh sáng bao quanh nhân vật.
- Linh lực hội tụ.
- Hạt năng lượng bay.
- Cột sáng đột phá cảnh giới.
- Hiệu ứng ngồi thiền.
- Linh khí hấp thụ từ môi trường.

### Ngũ hành
- Kim: ánh sáng vàng, kim loại phát sáng.
- Mộc: lá cây, dây leo, năng lượng xanh.
- Thủy: nước, sóng, băng.
- Hỏa: lửa, tro, năng lượng đỏ.
- Thổ: đá, bụi, địa chấn.

### Tiên pháp đặc biệt
- Hỏa Long.
- Băng Long.
- Lôi Điện.
- Phong Nhận.
- Hỏa Cầu.
- Băng Trụ.
- Lôi Kiếp.
- Kiếm Trận.
- Pháp Trận.
- Hộ Thuẫn.
- Dịch Chuyển.
- Phi Hành.

Các hiệu ứng phải có chuyển động, ánh sáng, particle và tương tác với môi trường.

## 6. QUÁI THÚ VÀ LINH THÚ

Tạo hoặc tích hợp model:
- Thanh Long.
- Bạch Hổ.
- Chu Tước.
- Huyền Vũ.
- Kỳ Lân.
- Phượng Hoàng.
- Cửu Vĩ Hồ.
- Giao Long.
- Hắc Long.
- Ma Thú.
- Linh Thú.

Mỗi sinh vật có:
- Model 3D.
- Animation riêng.
- Idle.
- Walk hoặc Fly.
- Attack.
- Skill.
- Hit reaction.
- Hiệu ứng năng lượng.
- Âm thanh phù hợp.

## 7. THẾ GIỚI 3D

Xây dựng môi trường:
- Núi tiên.
- Đảo bay.
- Biển mây.
- Thác nước.
- Rừng trúc.
- Rừng cổ thụ.
- Thành trì.
- Môn phái.
- Đại điện.
- Hang động.
- Bí cảnh.
- Hồ linh tuyền.
- Tháp tu luyện.
- Đấu trường.
- Khu vực boss.

Môi trường phải có chiều sâu, vật liệu chân thực, ánh sáng và bóng đổ.

## 8. ÁNH SÁNG VÀ ĐỒ HỌA

Sử dụng:
- Physically Correct Lighting.
- PBR Materials.
- Environment Mapping.
- Ambient Occlusion khi phù hợp.
- Shadow Mapping.
- Tone Mapping.
- Bloom.
- Fog.
- Sky Shader.
- Water Shader.
- Color Grading.
- Anti-aliasing.

Tạo bầu trời:
- Bình minh.
- Ban ngày.
- Hoàng hôn.
- Ban đêm.
- Trăng sáng.
- Mây chuyển động.
- Sao và thiên hà.

Không lạm dụng Bloom hoặc ánh sáng khiến hình ảnh bị cháy sáng.

## 9. THỜI TIẾT VÀ MÔI TRƯỜNG ĐỘNG

- Mưa.
- Tuyết.
- Sương mù.
- Gió.
- Sấm chớp.
- Mây di chuyển.
- Lá cây rung.
- Cỏ chuyển động.
- Thác nước.
- Mặt hồ phản chiếu.
- Chu kỳ ngày và đêm.

Các hiệu ứng phải thay đổi theo thời gian và khu vực.

## 10. CAMERA VÀ ĐIỀU KHIỂN

Tạo camera góc nhìn thứ ba:
- Xoay camera bằng chuột.
- Zoom.
- Theo dõi nhân vật.
- Camera không xuyên địa hình.
- Camera chuyển cảnh mượt.
- Hỗ trợ bàn phím và chuột.
- Hỗ trợ màn hình cảm ứng nếu phù hợp.

Có chế độ xem nhân vật và chế độ khám phá thế giới.

## 11. HỆ THỐNG TẢI MODEL

Xây dựng AssetManager:

- GLTFLoader.
- DRACOLoader.
- KTX2Loader nếu cần.
- Loading Progress.
- Asset Cache.
- Lazy Loading.
- Texture Management.
- Model Management.
- Error Handling.
- Resource Disposal.

Không tải toàn bộ model nặng cùng lúc.

## 12. TỐI ƯU HIỆU NĂNG

Thiết bị mục tiêu là laptop phổ thông có GPU tích hợp.

Phải có 4 chế độ đồ họa:

- Low.
- Medium.
- High.
- Ultra.

Áp dụng:
- LOD.
- Frustum Culling.
- InstancedMesh.
- Texture Compression.
- Giới hạn Particle.
- Giảm Shadow Map khi cần.
- Tối ưu Draw Calls.
- Giải phóng tài nguyên khi rời khu vực.
- Không để rò rỉ bộ nhớ.

Ưu tiên tốc độ khung hình ổn định và chất lượng hình ảnh cân bằng.

## 13. CẤU TRÚC MODULE

Tổ chức code theo trách nhiệm, tương thích với dự án hiện tại.

Các module đề xuất:

- CharacterManager.
- CharacterSelection.
- AnimationManager.
- AssetManager.
- VFXManager.
- ParticleManager.
- LightingManager.
- WeatherManager.
- EnvironmentManager.
- CameraManager.
- CreatureManager.
- AudioManager.
- PerformanceManager.

Không tạo module trùng lặp với những module đã có.

## 14. QUY TRÌNH THỰC HIỆN

Giai đoạn 1: Phân tích toàn bộ source code và xác định kiến trúc hiện tại.

Giai đoạn 2: Kiểm tra nguồn tài nguyên, giấy phép, định dạng và chất lượng model.

Giai đoạn 3: Tích hợp nhân vật nam/nữ và animation.

Giai đoạn 4: Tích hợp môi trường và cảnh vật.

Giai đoạn 5: Tích hợp hiệu ứng tiên pháp, particle và ánh sáng.

Giai đoạn 6: Tích hợp quái thú, linh thú và boss.

Giai đoạn 7: Tối ưu đồ họa và hiệu năng.

Giai đoạn 8: Kiểm thử toàn bộ game.

## 15. TIÊU CHÍ NGHIỆM THU

Chỉ hoàn thành khi:

- Game chạy được trên source hiện tại.
- Không mất tính năng cũ.
- Có thể chọn nhân vật nam và nữ.
- Nhân vật có model 3D thực tế.
- Animation hoạt động.
- Hiệu ứng tiên pháp hoạt động.
- Có môi trường 3D.
- Có ánh sáng và bóng đổ.
- Có thời tiết.
- Không có lỗi tải model nghiêm trọng.
- Không có lỗi console chưa xử lý.
- Không gây giảm hiệu năng nghiêm trọng.
- Có thể chuyển đổi chất lượng đồ họa.
- Các tài nguyên có nguồn và giấy phép rõ ràng.

## 16. BÁO CÁO SAU KHI HOÀN THÀNH

Hãy báo cáo:
1. Các file đã tạo.
2. Các file đã chỉnh sửa.
3. Model đã tích hợp.
4. Nguồn tải model.
5. Giấy phép tài nguyên.
6. Animation đã tích hợp.
7. Hiệu ứng đã tích hợp.
8. Hiệu năng trước và sau.
9. Các lỗi đã xử lý.
10. Những phần chưa thể thực hiện và lý do.

YÊU CẦU CUỐI CÙNG:

Không chỉ viết kế hoạch hoặc tạo giao diện minh họa. Hãy trực tiếp làm việc trên source code hiện tại, triển khai từng giai đoạn, chạy thử, sửa lỗi và giữ lại toàn bộ chức năng đang hoạt động.

Nếu thiếu model hoặc tài nguyên, hãy tìm nguồn hợp pháp thay thế. Không giả vờ đã tải hoặc tích hợp tài nguyên khi chưa thực sự làm được.
PHẦN BỔ SUNG – THẾ GIỚI TU TIÊN
PHẦN 21. HỆ THỐNG KINH TẾ VÀ GIAO DỊCH
- Tiền tệ trong game.
- Linh thạch thường, trung cấp, cao cấp.
- Tiền vàng và điểm cống hiến.
- Cửa hàng NPC.
- Cửa hàng tông môn.
- Chợ giao dịch.
- Mua bán vật phẩm.
- Lịch sử giao dịch.
- Định giá vật phẩm.
- Kho cá nhân.
- Kho tông môn.
- Hệ thống thuế giao dịch.
- Kiểm soát vật phẩm và tiền tệ được tạo ra.
Không cho phép nhân bản vật phẩm hoặc giao dịch vượt quá số lượng sở hữu.
PHẦN 22. HỆ THỐNG PVP VÀ ĐẤU TRƯỜNG




18









- Đấu tay đôi 1vs1.
- Đấu trường nhiều người.
- Thi đấu xếp hạng.
- Bang hội đối kháng.
- Chiến trường liên server.
- Bảng xếp hạng.
- Hệ thống mùa giải.
- Phần thưởng theo thứ hạng.
- Khu vực an toàn và khu vực PvP.
- Ghép trận theo cấp độ và sức mạnh.
Yêu cầu cân bằng nhân vật, giới hạn kỹ năng và chống gian lận.
PHẦN 23. HỆ THỐNG MULTIPLAYER ONLINE
- Nhiều người chơi cùng xuất hiện trong một thế giới.
- Đồng bộ vị trí nhân vật.
- Đồng bộ hoạt ảnh.
- Đồng bộ kỹ năng.
- Đồng bộ trạng thái chiến đấu.
- Chat trực tuyến.
- Danh sách bạn bè.
- Mời tổ đội.
- Rời tổ đội.
- Hiển thị tên người chơi.
- Hiển thị cảnh giới.
- Đồng bộ Boss thế giới.
- Đồng bộ nhiệm vụ nhóm.
- Kết nối lại khi mất mạng.
Thiết kế server-authoritative, xác thực dữ liệu phía máy chủ. Không giả lập multiplayer bằng cách tạo NPC mang tên người chơi.
PHẦN 24. HỆ THỐNG TỔ ĐỘI VÀ BẠN BÈ
- Thêm bạn bè.
- Xóa bạn bè.
- Chặn người chơi.
- Gửi lời mời tổ đội.
- Tạo tổ đội.
- Phân quyền đội trưởng.
- Theo dõi vị trí đồng đội.
- Chia sẻ nhiệm vụ.
- Phân phối phần thưởng.
- Tham gia bí cảnh theo nhóm.
- Hiển thị trạng thái online/offline.
PHẦN 25. HỆ THỐNG TÔNG MÔN NÂNG CAO




19






- Thành lập tông môn.
- Gia nhập và rời tông môn.
- Bổ nhiệm chưởng môn.
- Trưởng lão và hộ pháp.
- Đệ tử nội môn, ngoại môn.
- Cống hiến tông môn.
- Kho tài nguyên chung.
- Nhiệm vụ tông môn.
- Công trình tông môn.
- Đại hội tông môn.
- Tranh đoạt tài nguyên.
- Chiến tranh tông môn.
- Bảng xếp hạng tông môn.
PHẦN 26. HỆ THỐNG CỐT TRUYỆN VÀ LỰA CHỌN
- Cốt truyện chính có nhiều chương.
- Các tuyến truyện phụ.
- Đối thoại NPC có lựa chọn.
- Lựa chọn ảnh hưởng đến diễn biến.
- Nhiệm vụ ẩn.
- Bí mật lịch sử thế giới.
- Các nhân vật có câu chuyện riêng.
- Cutscene 3D.
- Hội thoại có biểu cảm nhân vật.
- Lưu các lựa chọn quan trọng.
- Nhiều kết thúc tùy tiến trình.
Không sử dụng hội thoại ngẫu nhiên thiếu liên kết với cốt truyện.
PHẦN 27. HỆ THỐNG BÍ CẢNH VÀ PHÓ BẢN




19






- Bí cảnh giới hạn thời gian.
- Bí cảnh khám phá.
- Bí cảnh tổ đội.
- Bí cảnh thử thách.
- Phó bản Boss.
- Phó bản nhiều tầng.
- Cơ chế giải đố.
- Cửa ải thử luyện.
- Rương kho báu.
- Phần thưởng theo độ khó.
- Cơ chế hồi sinh và thoát phó bản.
- Sinh thành bản đồ và thử thách theo cấu hình.
PHẦN 28. HỆ THỐNG NGHỀ NGHIỆP TU TIÊN
- Luyện Đan Sư.
- Luyện Khí Sư.
- Trận Pháp Sư.
- Phù Sư.
- Ngự Thú Sư.
- Linh Thực Sư.
- Khai Khoáng Sư.
- Giám Định Sư.
Mỗi nghề nghiệp có:
- Cấp độ nghề.
- Kinh nghiệm nghề.
- Công thức riêng.
- Nguyên liệu.
- Kỹ năng nghề.
- Trang bị hỗ trợ.
- Thành tựu nghề nghiệp.
- Sản phẩm có độ hiếm.
PHẦN 29. HỆ THỐNG ĐAN DƯỢC VÀ LÒ LUYỆN ĐAN
- Lò luyện đan 3D.
- Nguyên liệu luyện đan.
- Công thức đan dược.
- Phẩm chất đan dược.
- Tỷ lệ thành công.
- Cấp độ luyện đan.
- Hiệu ứng khi luyện thành.
- Hệ thống lưu công thức.
- Đan dược tăng kinh nghiệm.
- Đan dược hồi phục.
- Đan dược hỗ trợ đột phá.
Mỗi công thức phải có dữ liệu đầu vào, đầu ra và điều kiện rõ ràng.
PHẦN 30. HỆ THỐNG PHÁP BẢO VÀ VŨ KHÍ THẦN BINH




15






- Thần kiếm.
- Tiên kiếm.
- Ma kiếm.
- Pháp trượng.
- Linh châu.
- Thần đỉnh.
- Pháp luân.
- Chuông cổ.
- Hộ thân pháp bảo.
- Pháp bảo có cấp độ.
- Nâng cấp pháp bảo.
- Thức tỉnh pháp bảo.
- Kỹ năng riêng của pháp bảo.
- Hiệu ứng ngoại hình theo cấp độ.
PHẦN 31. HỆ THỐNG THẾ GIỚI SỐNG
- NPC có lịch trình sinh hoạt.
- NPC di chuyển giữa các địa điểm.
- NPC có hoạt động ngày và đêm.
- Thương nhân có thời gian hoạt động.
- Sinh vật xuất hiện theo khu vực.
- Chim bay trên bầu trời.
- Cá bơi dưới nước.
- Động vật có hành vi riêng.
- Cây cối phản ứng với gió.
- Môi trường phản ứng với thời tiết.
- Các sự kiện môi trường ngẫu nhiên.
PHẦN 32. HỆ THỐNG SỰ KIỆN THẾ GIỚI
- Thiên tài địa bảo xuất hiện.
- Boss thế giới xuất hiện.
- Bí cảnh mở cửa.
- Thiên kiếp đặc biệt.
- Đại hội tu tiên.
- Đấu giá hội.
- Sự kiện săn yêu thú.
- Sự kiện thu thập tài nguyên.
- Sự kiện tông môn.
- Sự kiện theo mùa.
Mỗi sự kiện có thời gian, điều kiện tham gia, tiến trình và phần thưởng. Sự kiện online phải được điều khiển bởi server.
PHẦN 33. HỆ THỐNG THIÊN KIẾP VÀ ĐỘT PHÁ NÂNG CAO
- Thiên kiếp riêng cho từng cảnh giới.
- Nhiều giai đoạn thử thách.
- Hiệu ứng bầu trời biến đổi.
- Mây kiếp tụ hội.
- Sấm sét và ánh sáng.
- Pháp trận bảo vệ.
- Hệ thống chuẩn bị tài nguyên.
- Thành công và thất bại có xử lý riêng.
- Phần thưởng đột phá.
- Cảnh giới và danh hiệu mới.
PHẦN 34. HỆ THỐNG TÙY CHỈNH NHÂN VẬT
- Tùy chỉnh khuôn mặt.
- Kiểu tóc.
- Màu tóc.
- Trang phục.
- Phụ kiện.
- Vũ khí hiển thị.
- Hiệu ứng linh lực.
- Danh hiệu.
- Khung avatar.
- Ngoại hình khi chiến đấu.
- Ngoại hình khi ngự kiếm.
Mọi tùy chỉnh phải tương thích với rig và model thực tế.
PHẦN 35. HỆ THỐNG GIAO DIỆN MMORPG NÂNG CAO




16






Bổ sung:
- Chat tổng.
- Chat thế giới.
- Chat riêng.
- Chat tổ đội.
- Chat tông môn.
- Danh sách người chơi gần đó.
- Thông tin mục tiêu.
- Bảng xếp hạng.
- Bảng sự kiện.
- Bảng giao dịch.
- Bảng thư.
- Hộp thư phần thưởng.
- Hệ thống đánh dấu mục tiêu.
- Thanh trạng thái hiệu ứng.
- Thanh kỹ năng có thể tùy chỉnh vị trí.
PHẦN 36. HỆ THỐNG THƯ VÀ QUÀ TẶNG
- Gửi thư trong game.
- Nhận thư.
- Đính kèm vật phẩm.
- Gửi quà.
- Lịch sử nhận quà.
- Thông báo thư mới.
- Hộp thư hệ thống.
- Quà tặng sự kiện.
Đối với bản online, giao dịch thư và vật phẩm phải được xác thực phía server.
PHẦN 37. HỆ THỐNG CHỐNG GIAN LẬN VÀ BẢO MẬT
- Xác thực dữ liệu phía server.
- Kiểm tra tốc độ di chuyển.
- Kiểm tra trạng thái chiến đấu.
- Kiểm tra quyền sử dụng kỹ năng.
- Chống sửa số lượng vật phẩm.
- Chống nhận thưởng nhiều lần.
- Chống giả mạo yêu cầu giao dịch.
- Giới hạn tốc độ API.
- Ghi nhật ký sự kiện quan trọng.
- Phát hiện hành vi bất thường.
- Sao lưu dữ liệu người chơi.
Không tin tưởng dữ liệu quan trọng do client gửi lên.
PHẦN 38. HỆ THỐNG QUẢN TRỊ GAME ADMIN
- Dashboard tổng quan.
- Quản lý người chơi.
- Quản lý tài khoản.
- Quản lý nhân vật.
- Quản lý vật phẩm.
- Quản lý nhiệm vụ.
- Quản lý Boss.
- Quản lý bản đồ.
- Quản lý sự kiện.
- Quản lý máy chủ.
- Quản lý báo cáo lỗi.
- Nhật ký hoạt động.
- Công cụ kiểm tra dữ liệu.
Phân quyền Admin, Moderator và Game Master. Tất cả thao tác quản trị phải được xác thực và ghi nhật ký.
PHẦN 39. HỆ THỐNG PHÂN TÍCH VÀ THEO DÕI HIỆU NĂNG
- FPS.
- Frame time.
- Draw calls.
- Triangle count.
- Texture memory.
- RAM sử dụng.
- Thời gian tải model.
- Thời gian tải bản đồ.
- Số lượng NPC.
- Số lượng particle.
- Lỗi JavaScript.
- Lỗi tải tài nguyên.
- Theo dõi hiệu suất theo khu vực.
Có chế độ Developer Debug bật/tắt trong Settings.
PHẦN 40. HỆ THỐNG KIẾN TRÚC VÀ PHÁT HÀNH GAME
- Quản lý phiên bản game.
- Quản lý phiên bản dữ liệu.
- Asset Bundle.
- Tải tài nguyên theo khu vực.
- Kiểm tra tính toàn vẹn asset.
- Cơ chế cập nhật game.
- Changelog.
- Màn hình bảo trì.
- Hệ thống thông báo phiên bản mới.
- Sao lưu và khôi phục Save.
- Xử lý lỗi khi cập nhật.
- Phân biệt môi trường Development, Staging và Production.
PHẦN 41. HỆ THỐNG KIỂM THỬ CHẤT LƯỢNG GAME
Xây dựng bộ kiểm thử tự động:
- Kiểm tra tải nhân vật.
- Kiểm tra animation.
- Kiểm tra chuyển đảo.
- Kiểm tra va chạm.
- Kiểm tra kỹ năng.
- Kiểm tra sát thương.
- Kiểm tra nhận thưởng.
- Kiểm tra lưu game.
- Kiểm tra tải game.
- Kiểm tra giao dịch.
- Kiểm tra nhiệm vụ.
- Kiểm tra hiệu năng.
- Kiểm tra lỗi console.
Không chỉ kiểm tra giao diện mà phải kiểm tra logic thực tế.
PHẦN 42. HỆ THỐNG KIẾN TRÚC DỮ LIỆU GAME
Thiết kế Data-Driven Architecture:
- Character Database.
- Item Database.
- Skill Database.
- Monster Database.
- Boss Database.
- Quest Database.
- Map Database.
- Cultivation Database.
- Equipment Database.
- Recipe Database.
- Achievement Database.
- Event Database.
Tách dữ liệu khỏi logic lập trình. Sử dụng ID duy nhất, kiểm tra tham chiếu và versioning để dễ mở rộng.
PHẦN 43. HỆ THỐNG HỖ TRỢ NGƯỜI CHƠI
- Trung tâm trợ giúp.
- Hướng dẫn sử dụng.
- FAQ.
- Gửi báo lỗi.
- Báo cáo người chơi.
- Gửi phản hồi.
- Lịch sử hỗ trợ.
- Thông báo bảo trì.
- Hướng dẫn cập nhật.
PHẦN 44. QUY TẮC TRIỂN KHAI TỔNG THỂ
Đây là phần rất quan trọng, nên yêu cầu AI tuân thủ:
1. Không triển khai tất cả hệ thống cùng một lúc.
2. Không tạo nhiều module trùng chức năng.
3. Phải kiểm tra source code trước khi quyết định tạo file.
4. Mỗi tính năng phải có dữ liệu, logic, giao diện và kiểm thử.
5. Ưu tiên hệ thống nền tảng trước hệ thống phụ.
6. Không sử dụng dữ liệu giả để báo cáo tính năng đã hoàn thành.
7. Không tải asset không rõ giấy phép.
8. Không để AI tự ý thay đổi công nghệ nền tảng.
9. Có cơ chế rollback khi thay đổi gây lỗi.
10. Cập nhật tài liệu kiến trúc sau mỗi giai đoạn.
tiếp bổ sung các tính năng trên