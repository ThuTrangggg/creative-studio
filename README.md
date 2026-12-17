# Creative Studio · MVP

Editor creative game dùng chung, chạy trong trình duyệt Chrome/Edge với Three.js 0.170.0. Không cần backend, API AI, npm install hoặc paid render.

## Chạy ngay
1. Download `index.html` từ thư mục này (GitHub → Download raw file).
2. Mở file HTML bằng Chrome/Edge có kết nối Internet để tải thư viện Three.js được pin phiên bản.
3. Muốn có URL dùng chung: host riêng thư mục này như static site, bật kiểm soát truy cập nếu có asset nội bộ. Không public repo game hoặc nhúng asset riêng tư vào một site công khai.

## Thao tác
- Import GLB, FBX, PNG/JPG/WebP, MP4/WebM từ máy. GLB nhúng texture là định dạng khuyến nghị; FBX có texture ngoài cần chuyển sang GLB trước.
- Thêm hình khối hoặc chọn asset ở danh sách, dùng gizmo để di chuyển, xoay, thay đổi scale.
- Chọn mốc thời gian, chỉnh thuộc tính, bấm + Keyframe. Đặt ít nhất hai keyframe; editor nội suy giữa chúng. Camera có track riêng; orbit/zoom rồi bấm + Key camera.
- Chọn tỷ lệ 9:16, 16:9 hoặc 1:1; thay ánh sáng/nền, bật tắt mặt sàn.
- Lưu JSON chứa model/media dưới dạng nhúng, keyframe, camera, cài đặt. Mở JSON để chỉnh lại.
- Xuất footage 720p qua MediaRecorder trong thời gian thực. MP4 khi trình duyệt hỗ trợ, WebM nếu không. Giữ tab mở; video kết xuất chưa có audio.

## Phạm vi v1
Editor dựng cảnh + animation đơn giản nhiều đối tượng. Chưa phải NLE đầy đủ: chưa có cắt ghép đa clip/audio, chỉnh topology, rig/bone riêng, shader/VFX nâng cao, onion skin, undo/redo, cloud sync. Các asset chưa được tự động tải từ repo riêng tư. Không phục hồi được keyframe từ video/GIF đã render; làm creative mới bằng project JSON nguồn.

## Tiết kiệm token
- Một file HTML chứa UI, style và logic; không build.
- Khi giao việc mới, AI chỉ sửa phần liên quan trong file hoặc bàn giao project JSON mới.
- Mỗi video dùng JSON + asset, tránh dựng lại editor. Lưu phiên bản qua Git; không sửa code game.
- Có thể tách file khi tính năng tăng, thay vì đưa toàn bộ source vào mỗi prompt.

Kiểm tra MVP: cú pháp module được kiểm tra. Chưa kiểm thử trình duyệt/ghi video thật do môi trường thực thi hiện tại không khởi chạy được.
