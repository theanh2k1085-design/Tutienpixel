# Tu Tiên: Khởi Nguyên — Bản Test Web

Bản thử nghiệm (MVP) chơi được trên trình duyệt, chắt lọc lõi gameplay từ Master Prompt **Tu Tiên Pixel Art**.
Toàn bộ đồ họa pixel art và âm thanh được sinh tự động bằng code — không cần tài nguyên ngoài.

## Chạy game

Cách đơn giản nhất: mở `index.html` bằng trình duyệt (double-click).

Hoặc chạy qua local server:

```bash
npx serve .
# hoặc
python3 -m http.server 8000
```

Sau đó mở `http://localhost:8000`.

## Điều khiển

| Phím | Hành động |
| --- | --- |
| `WASD` / mũi tên | Di chuyển |
| `J` / chuột trái | Vung kiếm |
| `Space` / `Shift` | Ngự phong lướt (né đòn, bất tử tạm thời) |
| `1` | Vạn Kiếm Quy Tông — phóng 3 kiếm khí |
| `2` | Hỏa Cầu Thuật — cầu lửa nổ diện rộng |
| `3` | Kim Chung Tráo — khiên hấp thụ sát thương |
| `4` | Lôi Phạt — gọi sét đánh kẻ địch |
| `Esc` / `P` | Tạm dừng |
| `M` | Tắt / bật tiếng |
| `Enter` | Xác nhận (bắt đầu / chơi lại) |

## Nội dung bản test

- Bản đồ **Thanh Vân Sơn**: cỏ, đường đất, ao, trúc, đá, linh thảo hồi máu (hồi sinh sau 45 giây).
- 3 loại yêu thú: **Yêu Lang**, **Độc Xà**, **Hỏa Linh** (bắn xa) + **Hắc Phong Yêu Vương** (boss tinh anh đa chiêu, thanh máu riêng, cuồng bạo khi còn ít máu).
- Hệ tu luyện: thu thập linh khí tăng tu vi, **đột phá 6 cảnh giới** Phàm Nhân → Luyện Khí → Trúc Cơ → Kim Đan → Nguyên Anh → Hóa Thần. Đạt Hóa Thần = **Phi Thăng Tiên Giới** (màn chiến thắng).
- Đồ rơi: linh khí (tự bay về phía người chơi), linh thạch, sát thương bạo kích, hitstop, rung màn hình, số sát thương bay.
- HUD cổ phong: thanh Sinh Lực / Linh Lực / Tu Vi, thanh kỹ năng có cooldown, boss bar, banner đột phá.
- Âm thanh SFX tổng hợp bằng Web Audio API.

## Cấu trúc

```
index.html        # Entry point
style.css
js/
  utils.js        # Toán học, va chạm circle-vs-rect
  data.js         # Cấu hình: cảnh giới, kỹ năng, quái, hằng số
  audio.js        # Tổng hợp SFX Web Audio
  sprites.js      # Pixel art tự vẽ bằng code (nhân vật, quái, props, icon)
  entities.js     # Player, Enemy, Projectile, Pickup
  world.js        # Sinh bản đồ, collision với props
  ui.js           # HUD, title, pause, thua, chiến thắng
  game.js         # Game loop logic, combat, camera, hiệu ứng
  main.js         # Khởi chạy + fixed timestep
test/
  smoke.js        # Kiểm thử logic bằng Node với DOM stub
```

## Kiểm thử

```bash
node test/smoke.js
```

Kiểm tra: di chuyển, tấn công trúng quái, cả 4 kỹ năng, đột phá cảnh giới, quái chết rơi đồ, thua/chơi lại, tạm dừng, Phi Thăng, và 90 giây mô phỏng ngẫu nhiên kèm render.

## Hướng phát triển tiếp (theo Master Prompt)

- Thêm hệ thống lưu/tải (LocalStorage, nhiều ô lưu)
- Luyện đan, túi đồ & trang bị, NPC + nhiệm vụ
- Thêm biomes, bí cảnh roguelite, độ kiếp Thiên Lôi
- BGM ngũ cung adaptive
