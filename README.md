# Creative Studio · v1.1

Editor creative game dùng chung, chạy trong trình duyệt Chrome/Edge với Three.js 0.170.0. Không cần backend, API AI, npm install hoặc paid render.

## Chạy ngay
Mở bản GitHub Pages của repo Creative Studio qua HTTPS. Dùng trình duyệt hỗ trợ WebGL và có kết nối Internet để tải Three.js được pin phiên bản. Repo game và mọi project JSON chứa asset riêng tư phải giữ private.

## Thao tác
- Import GLB, FBX, PNG/JPG/WebP, MP4/WebM từ máy. GLB nhúng texture là định dạng khuyến nghị; FBX có texture ngoài cần chuyển sang GLB trước.
- Thêm hình khối hoặc chọn asset ở danh sách, dùng gizmo để di chuyển, xoay, thay đổi scale.
- Chọn mốc thời gian, chỉnh thuộc tính, bấm + Keyframe. Đặt ít nhất hai keyframe; editor nội suy giữa chúng. Camera có track riêng; orbit/zoom rồi bấm + Key camera.
- Chọn tỷ lệ 9:16, 16:9 hoặc 1:1; thay ánh sáng/nền, bật tắt mặt sàn.
- Lưu JSON chứa model/media dưới dạng nhúng, keyframe, camera, cài đặt. Mở JSON để chỉnh lại.
- Xuất footage 720p qua MediaRecorder trong thời gian thực. MP4 khi trình duyệt hỗ trợ, WebM nếu không. Giữ tab mở; video kết xuất chưa có audio.

## Phạm vi v1
Editor dựng cảnh + animation đơn giản nhiều đối tượng. Chưa phải NLE đầy đủ: chưa có cắt ghép đa clip/audio, chỉnh topology, rig/bone riêng, shader/VFX nâng cao, onion skin, undo/redo, cloud sync. v1.1 bổ sung import asset trực tiếp từ repository bằng quyền chỉ đọc. Không phục hồi được keyframe từ video/GIF đã render; làm creative mới bằng project JSON nguồn.

## Tiết kiệm token
- Một file HTML chứa editor và module github-assets.js riêng cho import; không build.
- Khi giao việc mới, AI chỉ sửa phần liên quan trong file hoặc bàn giao project JSON mới.
- Mỗi video dùng JSON + asset, tránh dựng lại editor. Lưu phiên bản qua Git; không sửa code game.
- Có thể tách file khi tính năng tăng, thay vì đưa toàn bộ source vào mỗi prompt.

Bản MVP ban đầu đã được kiểm tra cú pháp module; chưa kiểm thử xuất video trên mọi trình duyệt.


## v1.1 · Import trực tiếp từ GitHub

Trên Creative Studio, chọn **+ Nhập từ GitHub**:
1. Dán link GitHub của repo, thư mục (tree), file (blob/raw), hoặc nhập `owner/repo`.
2. Nếu repo private, tạo [fine-grained personal access token](https://github.com/settings/personal-access-tokens/new) trên GitHub, giới hạn **Only select repositories** đúng repo game, **Contents: Read-only**, thời hạn phù hợp. Không dùng token có quyền ghi, không gửi token trong chat. Với repo public, không cần token.
3. Nhập token vào ô mật khẩu, chọn Duyệt, mở thư mục hoặc lọc tên, tick asset cần dùng và bấm Nhập. Branch trống dùng nhánh mặc định. Với tên branch có dấu /, nhập branch và đường dẫn riêng.
4. Đóng cửa sổ để xóa token trong phiên; asset đã nhập vẫn ở trong scene. Lưu JSON sẽ nhúng nội dung asset và tải file xuống thiết bị — giữ JSON này riêng tư.

Không có backend hoặc proxy; request chỉ tới `https://api.github.com`. Token không được lưu vào source, localStorage hoặc project JSON; app không upload asset lên Pages hay repo Creative Studio. GitHub Pages công khai chỉ chứa editor. Giới hạn 50 MB/file và 100 MB/lượt để hạn chế bộ nhớ trên iPad. Git LFS và FBX/GLB phụ thuộc file texture ngoài chưa hỗ trợ; GitHub Contents API trả tối đa 1.000 mục mỗi thư mục.

Editor vẫn tải Three.js phiên bản pin từ CDN và cần WebGL. Chỉ nhập token read-only có phạm vi nhỏ và dùng bản editor do bạn kiểm soát. Nếu không dùng nữa, thu hồi token trên GitHub.

Tính năng import trong phiên bản này không thay đổi quyền repo, không ghi vào repo game và không sync project lên cloud. Mở trang qua HTTPS (GitHub Pages) thay vì trực tiếp bằng file HTML.
