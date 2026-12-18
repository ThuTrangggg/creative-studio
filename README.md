# Creative Studio · v2.3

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

## v2.0 · Project JSON tham chiếu asset

- **Lưu JSON nhẹ**: các asset nhập từ GitHub lưu `source: {type:"github", repo, ref, path, sha, size}` thay vì nội dung nhúng. Asset từ thiết bị vẫn được nhúng để không mất dữ liệu. Không có token trong project.
- **Mở JSON**: v1 (nhúng) và v2 (tham chiếu hoặc nhúng) đều được đọc. Với file tham chiếu, editor hiển thị danh sách repo; chỉ nhập fine-grained token **Contents: Read-only** đúng repo nếu repo private. Dữ liệu tải trực tiếp từ API GitHub. Nếu có SHA, editor kiểm tra bytes khớp blob đã lưu; không thay asset bằng phiên bản khác âm thầm. Token bị xóa sau khi mở/hủy. Giới hạn 50 MB/file, 100 MB asset tải từ GitHub/lượt.
- FBX: nếu chọn model và ảnh cùng tên trong một lượt import, ảnh trở thành texture thay vì plane. Trong JSON v2 có thể chỉ định `texture` (ID asset ảnh), `textures` (map tên material sang ID ảnh), và `textureFilter:"nearest"` cho palette. Các file dependency cũng được giữ khi lưu. Không hỗ trợ Unity prefab, shader/VAT hay Git LFS.
- Thêm Cylinder, Ring, Rock, Ground ring, keyframe glow (emissive material), lọc đối tượng/track và marker theo thời gian. Built-in FBX clips có thể được chọn theo tên.
- Project JSON có thể trao đổi riêng giữa AI và người dựng. Không commit JSON tham chiếu game private lên repo editor public.

### Schema v2 (rút gọn)
```json
{
  "version": 2, "name": "Creative", "duration": 5,
  "settings": {"aspect":"9:16","background":"#263746","light":2.5,"ambient":1.35,"floor":true,"grid":false},
  "camera":{"p":[0,3,5],"target":[0,0,0],"fov":38},
  "cameraKeys":[], "markers":[{"t":2,"label":"Awakening"}],
  "assets":{"pet":{"name":"pet.fbx","ext":"fbx","source":{"type":"github","repo":"owner/game","ref":"main","path":"Assets/pet.fbx"}}},
  "objects":[{"uid":"pet1","name":"Pet","kind":"fbx","asset":"pet","base":{"p":[0,0,0],"r":[0,0,0],"s":[1,1,1],"color":null,"opacity":1,"glow":0,"clipName":"Idle"},"keys":[],"clip":0}]
}
```
`p/r/s` are position, rotation (radians), scale. `keys` uses `{t,v}` with time in seconds and the same state shape as base. All asset references stay private in the project supplied by its owner.

### v2.1 — Model editing
Chọn vật thể rồi chọn chế độ ở thanh công cụ:
- **Edit Mesh**: chọn mesh part và Vertex/Edge/Face (tam giác); chạm bề mặt để chọn, dùng gizmo Di chuyển/Xoay/Scale hoặc dịch XYZ trực tiếp. Các đỉnh trùng vị trí được chỉnh cùng nhau để tránh nứt đường nối.
- **Pose Rig**: dành cho GLB/FBX đã có xương. Chọn xương từ danh sách hoặc chạm vào điểm xương; chỉnh vị trí, xoay, scale, sau đó đặt keyframe. Nội suy quaternion giữa các pose.
- **Sculpt**: brush Pull/Push/Smooth, bán kính theo kích thước mesh, cường độ. Kéo trên bề mặt để chỉnh, kéo ngoài model để xoay camera.
- Undo/Redo (20 bước trong phiên) và reset mesh/pose. JSON v2 lưu delta vertex và pose; vẫn mở được JSON v1/v2 cũ. Dữ liệu gốc trên GitHub không bị sửa; mesh chỉnh độc lập giữa các bản sao. Thao tác mesh dùng tư thế nghỉ của rig, không thay đổi topology. Chưa có tạo rig mới, weight painting, extrude/remesh hoặc sculpt động theo keyframe.

## v2.2 · Cloud Sync (không cần API AI)
Repo web vẫn chỉ chứa code. Tạo riêng `ThuTrangggg/creative-studio-projects` **Private**, có README/nhánh mặc định; cấp cho connector GitHub quyền repo này. Trong GitHub tạo fine-grained PAT riêng cho repo project, Contents: Read and write, thời hạn ngắn; không dùng token repo game. Chỉ nhập token trong dialog Cloud Sync, không gửi qua chat. Token không được lưu sau khi tải lại tab.

- Mở project trong Studio, bấm **Cloud Sync**, nhập ID project (ví dụ `mossling-awakening`) và token, **Kết nối**. Project mới: bấm **Lưu lên cloud**; auto sync định kỳ 15 giây khi tab hiện và editor rảnh. Các project cũ: duyệt rồi áp dụng bản cloud.
- **Asset GitHub**: chỉ lưu tham chiếu hiện có và Git SHA (nếu có). Không ghi vào repo game. Nếu dùng asset từ thiết bị, tick cho phép lưu vào repo private: từng asset được lưu một lần ở `assets/<git-blob-sha>.<ext>`, tối đa 50 MB/file; JSON chỉ lưu tham chiếu. Từ chối đồng bộ khi repo không private.
- **AI/ChatGPT**: đọc và cập nhật đúng `projects/<id>.json` qua GitHub connector. Format là Studio JSON v2, không chứa token hoặc blob nhúng; dùng SHA hiện tại khi update. Không sửa file asset. Thông báo cho người dùng tên project và thay đổi. Không tự động gọi AI, không API key/chi phí AI riêng.
- **Xung đột**: kiểm tra SHA trước khi ghi; nếu AI hoặc tab khác cập nhật, auto sync dừng và hiển thị số object thêm/sửa/xóa. Áp dụng bản mới bằng nút duyệt, hoặc tải JSON local ra để giữ riêng. Hoàn tác bản cloud phục hồi cảnh local trong phiên và tắt auto; bấm Lưu để gửi lại. GitHub có commit history. Mở JSON khác/tạo project mới sẽ ngắt sync để tránh lưu nhầm.
- Lần mở lại, có thể cần token read-only game nếu asset chưa được tải ở tab; token cloud không gửi đến repo game. Chưa hỗ trợ hợp nhất tự động hai bản xung đột, không sync khi tab ẩn hoặc đang playback/recording, không tự đồng bộ sau đóng tab. Giới hạn metadata 8 MB, tổng tải model tham chiếu 100 MB. Không có backend riêng.

## v2.3 · Dễ thao tác hơn
- Undo / Redo ở thanh viewport, dùng chung 25 thao tác cho cả cảnh (thêm/xóa/nhân bản/import, transform, keyframe, tint, opacity, glow, môi trường, pose, mesh, sculpt). Ctrl/Cmd+Z hoàn tác; Ctrl/Cmd+Shift+Z hoặc Ctrl+Y làm lại. Nếu đang nhập trong ô text/number, ưu tiên hoàn tác của ô nhập; click viewport trước khi dùng undo scene.
- Mỗi lần kéo gizmo hoặc brush là một thao tác. Lịch sử chỉ trong phiên và được reset khi mở/tạo project mới hoặc áp dụng bản cloud; Cloud Sync có Undo riêng cho bản cloud. Không hoàn tác thao tác orbit/zoom thuần tuý, xuất video hay ghi GitHub.
- G/R/S chọn di chuyển/xoay/scale; F focus object; Space play/pause (khi không nhập liệu); Escape về Object. Hướng dẫn ngắn theo mode tại viewport.
- Edit Mesh mặc định chọn mặt tam giác, có thể chạm trực tiếp vào bất kỳ mesh part nào của object đang chọn; Sculpt cũng tự chọn part khi bắt đầu stroke.
