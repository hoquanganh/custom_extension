# custom_extension

Bộ công cụ web cá nhân cho Chrome và Firefox (Manifest V3): gom các tuỳ chỉnh lặt vặt khi lướt web vào một extension, nằm trong thư mục `extension/`.

## Tính năng

- **Tải nhạc/video đang phát:** bấm icon extension để hiện nút **Tải MP3** hoặc **Tải MP4**. File được đặt tên theo bài hát và ca sĩ, ví dụ `Tên bài - Ca sĩ.mp3`.
- **Gỡ bảng "Phát hiện trình chặn quảng cáo"** trên xem20.net và mở khoá trang phía sau. Tính năng này tự chạy, không cần bấm gì.

Extension không chặn quảng cáo. Hãy dùng kèm một trình chặn như AdBlock.

## Cài đặt

Tải mã nguồn về máy trước:

```bash
git clone https://github.com/hoquanganh/custom_extension.git
```

### Chrome (và Brave, Edge, Chromium)

1. Mở `chrome://extensions`.
2. Bật **Developer mode** ở góc phải trên.
3. Bấm **Load unpacked** và chọn thư mục `extension`.
4. Ghim extension lên thanh công cụ.

Trình duyệt chạy extension trực tiếp từ thư mục này, nên đừng xoá hay di chuyển nó sau khi cài.

### Firefox

1. Mở `about:debugging#/runtime/this-firefox`.
2. Bấm **Load Temporary Add-on…** và chọn file `extension/manifest.json`.

Add-on cài kiểu này sẽ mất khi khởi động lại Firefox và phải nạp lại. Muốn cài hẳn thì cần thêm `browser_specific_settings.gecko.id` vào `manifest.json` rồi ký add-on qua [addons.mozilla.org](https://addons.mozilla.org/developers/).

### Cập nhật sau khi sửa code

- **Chrome:** bấm nút tải lại của extension trong `chrome://extensions`.
- **Firefox:** bấm **Reload** trong `about:debugging`.

Sau đó tải lại trang web đang mở.

## Cách dùng

### Tải nhạc

1. Mở trang nhạc, ví dụ <https://zingmp3.vn/zing-chart>, và phát một bài.
2. Bấm icon extension.
3. Bấm **Tải MP3**. Muốn lấy link thì bấm chuột phải vào nút và sao chép link.

### xem20.net

Mở trang như bình thường, bảng chặn sẽ tự biến mất. Bảng có thể nháy lên một chút trước khi bị gỡ.

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
| --- | --- |
| "Chưa thấy nhạc" | Phát bài hát trước, rồi mở lại popup. |
| "Trang này phát dạng stream chia nhỏ" | Trang không có file trực tiếp (ví dụ YouTube), extension không tải được. |
| "Không đọc được trang này" | Trình duyệt không cho extension chạy trên trang này, ví dụ trang cài đặt. |
| Link đã sao chép không mở được | Link của Zing MP3 có thời hạn. Phát lại bài để lấy link mới. |
| Bảng chặn vẫn hiện trên Firefox | Vào `about:addons`, chọn extension, mở tab **Permissions** và bật quyền cho xem20.net. |
| Bảng chặn hiện lại sau một thời gian | Có thể trang đã đổi tên bảng. Cập nhật `cd-access-gate` và `cd-access-locked` trong `sites/xem20.net.js`. |

## Giới hạn

- Chỉ tải đúng file trình duyệt đang phát, không mở khoá bài Premium hay chất lượng cao hơn.
- Link không có đuôi file được coi là `.mp3` (nhạc) hoặc `.mp4` (video).
- Nhạc và video có thể có bản quyền, chỉ nên tải để dùng cá nhân.

## Quyền sử dụng

| Quyền | Lý do |
| --- | --- |
| `activeTab`, `scripting` | Đọc link nhạc/video của tab hiện tại, chỉ khi bấm icon. |
| `downloads` | Lưu file về máy. |
| Truy cập `xem20.net` | Gỡ bảng chặn. |

Extension không thu thập hay gửi dữ liệu đi đâu.

## Cấu trúc

```
extension/              Thư mục nạp vào trình duyệt
├── manifest.json       Khai báo extension và quyền
├── icon.png
├── popup/              Công cụ chạy khi bấm icon
│   ├── popup.html      Mỗi công cụ một <section>
│   └── media.js        Tải nhạc/video
└── sites/              Script tự chạy, mỗi trang web một file
    └── xem20.net.js    Gỡ bảng chặn
tests/                  Test, không nạp vào trình duyệt
```

## Thêm tính năng mới

**Tuỳ chỉnh một trang web** (tự chạy khi mở trang): tạo `sites/<tên miền>.js`, rồi thêm một dòng vào `content_scripts` trong `manifest.json`:

```json
{ "matches": ["*://*.example.com/*"], "js": ["sites/example.com.js"] }
```

**Công cụ trong popup** (chạy khi bấm icon): tạo `popup/<công cụ>.js`, rồi thêm vào `popup.html` một `<section>` và một thẻ `<script type="module">`. Đặt tiền tố cho `id` theo tên công cụ (như `media-list`) để không trùng nhau.

Chỉ thêm quyền vào `manifest.json` khi tính năng thật sự cần, và ghi lý do vào bảng quyền ở trên.

## Test

Chạy test (cần Node.js):

```bash
node tests/media.test.cjs
```
