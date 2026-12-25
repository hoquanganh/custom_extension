# custom_extension

Bộ công cụ web cá nhân cho Chrome và Firefox (Manifest V3): gom các tuỳ chỉnh lặt vặt khi lướt web vào một extension, nằm trong thư mục `extension/`.

## Tính năng

- **Tải nhạc/video đang phát:** tab **Nhạc** hiện nút **Tải MP3** hoặc **Tải MP4**. File được đặt tên theo bài hát và ca sĩ, ví dụ `Tên bài - Ca sĩ.mp3`.
- **Đổi tốc độ phát:** từ 0.75x đến 2x, giữ nguyên khi sang bài tiếp theo.
- **Chụp trang:** tự cuộn hết trang và ghép thành một ảnh PNG, hoặc chỉ chụp phần đang thấy.
- **Mở khoá sao chép:** cho bôi đen, copy và bấm chuột phải trên trang bị chặn.
- **Sao chép link gọn:** bỏ các tham số theo dõi (`fbclid`, `utm_…`, `gclid`, `zarsrc`…) khỏi link.
- **Đổi nền sáng/tối:** đảo màu trang đang xem, trừ ảnh và video.
- **Bật/tắt cả extension** bằng công tắc ON/OFF ở góc dưới popup.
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

### Firefox (142 trở lên)

**Dùng thử khi đang sửa code:** mở `about:debugging#/runtime/this-firefox`, bấm **Load Temporary Add-on…** và chọn file `extension/manifest.json`. Add-on cài kiểu này mất khi khởi động lại Firefox.

**Cài hẳn:** Firefox chỉ giữ add-on đã được Mozilla ký.

1. Tăng `version` trong `extension/manifest.json` nếu phiên bản đó đã từng gửi ký.
2. Đóng gói:

   ```bash
   mkdir -p dist && rm -f dist/custom-extension.zip && (cd extension && zip -qrX ../dist/custom-extension.zip . -x '*.DS_Store')
   ```

3. Kiểm tra bằng công cụ của Mozilla (không bắt buộc):

   ```bash
   npx addons-linter --self-hosted dist/custom-extension.zip
   ```

4. Vào [addons.mozilla.org/developers](https://addons.mozilla.org/developers/), chọn **Submit a New Add-on**, chọn **On your own** (không hiện công khai trên cửa hàng) và tải file zip lên.
5. Ký xong, tải file `.xpi` về và mở bằng Firefox.

Giữ nguyên `gecko.id` trong `manifest.json`: đổi ID thì Firefox coi đó là một add-on khác.

### Cập nhật sau khi sửa code

- **Chrome:** bấm nút tải lại của extension trong `chrome://extensions`.
- **Firefox:** bấm **Reload** trong `about:debugging` với bản dùng thử. Bản cài hẳn thì phải ký lại và cài file `.xpi` mới.

Sau đó tải lại trang web đang mở.

## Cách dùng

### Tải nhạc

1. Mở trang nhạc, ví dụ <https://zingmp3.vn/zing-chart>, và phát một bài.
2. Bấm icon extension. Popup mở sẵn tab **Nhạc**.
3. Bấm **Tải MP3**. Muốn lấy link thì bấm chuột phải vào nút và sao chép link.

### Chụp trang

1. Mở trang cần chụp và đóng các bảng quảng cáo, thông báo đang che trang.
2. Bấm icon extension, chọn tab **Chụp**, rồi bấm **Chụp toàn trang** hoặc **Chỉ chụp phần đang thấy**.
3. Khi chụp toàn trang, giữ popup mở cho đến khi hiện "Đã lưu ảnh". Đóng popup giữa chừng sẽ huỷ lần chụp.

Ảnh được đặt tên theo tiêu đề trang. Nếu trang cuộn bên trong một khung (như Zing MP3) thì ảnh chỉ gồm phần nội dung của khung đó. Thanh cố định ở đầu trang chỉ xuất hiện một lần, thanh cố định ở cuối trang được ẩn đi.

### Tiện ích

Bấm icon extension, chọn tab **Tiện ích** rồi bấm tiện ích cần dùng. Chúng chỉ áp dụng cho trang đang mở, tải lại trang là trở về như cũ.

### Bật/tắt

Gạt công tắc ở góc dưới popup. Khi tắt, các script tự chạy (như trên xem20.net) dừng hẳn và các công cụ bị khoá. Trạng thái được nhớ cho lần mở sau. Tải lại trang đang mở để áp dụng.

### xem20.net

Mở trang như bình thường, bảng chặn sẽ tự biến mất. Bảng có thể nháy lên một chút trước khi bị gỡ.

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
| --- | --- |
| Popup báo "Chưa thấy nhạc" | Phát bài hát trước, rồi mở lại popup. |
| "Không có file để tải" | Trang phát dạng stream chia nhỏ (ví dụ YouTube), extension không tải được. |
| "Không đọc được trang này" | Trình duyệt không cho extension chạy trên trang này, ví dụ trang cài đặt. |
| "Đã lưu ảnh, nhưng không chụp được hết trang" | Trang quá dài hoặc cuộn vô tận. Extension dừng sau 60 lần cuộn. |
| Link đã sao chép không mở được | Link của Zing MP3 có thời hạn. Phát lại bài để lấy link mới. |
| Bảng chặn vẫn hiện trên Firefox | Vào `about:addons`, chọn extension, mở tab **Permissions** và bật quyền cho xem20.net. |
| Bảng chặn hiện lại sau một thời gian | Có thể trang đã đổi tên bảng. Cập nhật `cd-access-gate` và `cd-access-locked` trong `sites/xem20.net.js`. |

## Giới hạn

- Chỉ tải đúng file trình duyệt đang phát, không mở khoá bài Premium hay chất lượng cao hơn.
- Ảnh chụp trang rất dài được thu nhỏ để vừa giới hạn kích thước ảnh của trình duyệt.
- Link không có đuôi file được coi là `.mp3` (nhạc) hoặc `.mp4` (video).
- Nhạc và video có thể có bản quyền, chỉ nên tải để dùng cá nhân.

## Quyền sử dụng

| Quyền | Lý do |
| --- | --- |
| `activeTab`, `scripting` | Đọc link nhạc/video, chụp ảnh và chạy tiện ích trên tab hiện tại, chỉ khi bấm icon. |
| `downloads` | Lưu file về máy. |
| `storage` | Nhớ trạng thái bật/tắt. |
| Truy cập `xem20.net` | Gỡ bảng chặn. |

Extension không thu thập hay gửi dữ liệu đi đâu.

## Cấu trúc

```
extension/              Thư mục nạp vào trình duyệt
├── manifest.json       Khai báo extension và quyền
├── icon.png
├── popup/              Công cụ chạy khi bấm icon
│   ├── popup.html      Mỗi tab một <section id="view-…">
│   ├── popup.css
│   ├── popup.js        Chuyển tab và bật/tắt extension
│   ├── media.js        Tải nhạc/video, tốc độ phát
│   ├── screenshot.js   Chụp trang
│   ├── tools.js        Các tiện ích trong tab Tiện ích
│   ├── page.js         Hàm chung: chạy code trong trang đang mở
│   ├── file-name.js    Đặt tên file tải về
│   └── clean-url.js    Bỏ tham số theo dõi khỏi link
└── sites/              Script tự chạy, mỗi trang web một file
    └── xem20.net.js    Gỡ bảng chặn
tests/                  Test, không nạp vào trình duyệt
```

## Thêm tính năng mới

**Tuỳ chỉnh một trang web** (tự chạy khi mở trang): tạo `sites/<tên miền>.js`, rồi thêm một dòng vào `content_scripts` trong `manifest.json`:

```json
{ "matches": ["*://*.example.com/*"], "js": ["sites/example.com.js"] }
```

Trong file đó, đọc `off` từ `chrome.storage.local` trước khi chạy như `sites/xem20.net.js`, để công tắc ON/OFF có tác dụng.

**Tiện ích nhỏ:** thêm một `<button class="card">` vào `#view-tools` trong `popup.html` và một dòng `onClick(…)` trong `popup/tools.js`.

**Công cụ có màn hình riêng:** thêm `<section id="view-tên">` và nút `<button data-view="tên">` vào `popup.html`, tạo `popup/tên.js` rồi import nó trong `popup.js`.

Chỉ thêm quyền vào `manifest.json` khi tính năng thật sự cần, và ghi lý do vào bảng quyền ở trên.

## Test

Chạy test (cần Node.js 22 trở lên):

```bash
node tests/file-name.test.mjs && node tests/clean-url.test.mjs
```
