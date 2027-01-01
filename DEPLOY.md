# Deploy lên GitHub Pages

Repo này đã có sẵn workflow `.github/workflows/deploy.yml`. Không cần viết thêm gì —
bật Pages rồi push.

## 1. Repo đích và cái bẫy của nó

```
https://github.com/maitrongthinh/maitrongthinh
```

Site chạy ở domain riêng **https://thinh.2bd.net**, khai báo trong `public/CNAME`. Domain
riêng nằm ở gốc, nên `BASE_PATH` trong `.github/workflows/deploy.yml` để trống.

Repo trùng tên user nên GitHub coi nó là **profile repo**: `README.md` ở gốc hiện lên trang
profile. Nếu bỏ domain riêng, Pages sẽ phục vụ site ở `/maitrongthinh/`. Khi đó xóa
`public/CNAME` và đặt `BASE_PATH: '/maitrongthinh'`.

`basePath` chỉ xử lý URL do Next tự phát ra. Ảnh và nhạc trong `public/` phải đi qua
`asset()` ở `src/lib/asset.ts`, đừng viết `'/images/x.webp'` trần.

## 2. Push

```bash
npm run lint && npm run build   # kiểm tra trước
git add -A
git commit -m "..."
git push
```

Workflow "trích dẫn mỗi ngày" tự commit vào `README.md`, nên push có thể bị từ chối. Khi đó
chạy `git pull --rebase` rồi push lại.

## 3. Bật GitHub Pages

Trên GitHub: **Settings** → **Pages** → **Build and deployment** → **Source** đổi
thành **GitHub Actions**.

Bắt buộc. Nếu để mặc định "Deploy from a branch", Pages sẽ chạy Jekyll trên source
và bỏ qua workflow.

## 4. Chờ workflow

Tab **Actions** → run "Deploy to GitHub Pages". Hai job: `build` rồi `deploy`.
Xong thì site ở `https://thinh.2bd.net`.

Lần đầu mất 2–4 phút (cài dependencies). Lần sau nhanh hơn vì `cache: npm`.

## Những gì workflow tự làm

- `npm ci` rồi `npm run build` → static export ra `out/`
- `postbuild` chạy `scripts/flatten-flight.mjs out` — đổi tên các file payload có
  ký tự Windows/URL không hợp lệ; thiếu bước này thì route MDX bị hỏng khi điều
  hướng bằng client-side
- `GITHUB_TOKEN` được truyền vào build để phần GitHub stats không bị rate limit
  ẩn danh (60 request/giờ)
- Cron `17 4 * * *`: build lại mỗi ngày. Số liệu GitHub được bake vào HTML lúc
  build, không fetch ở browser, nên không rebuild thì số sẽ cũ dần
- `.nojekyll` nằm trong `public/` nên tự copy sang `out/`. Không có nó, GitHub bỏ
  qua toàn bộ thư mục `_next/`

## Kiểm tra trước khi push

```bash
npm run build
npm run serve:out   # http://localhost:4173
```

## Domain riêng

`public/CNAME` chứa đúng một dòng là domain. DNS cần 4 bản ghi `A` về GitHub Pages
(`185.199.108.153`, `.109.153`, `.110.153`, `.111.153`). Sau khi DNS đã trỏ đúng, vào
**Settings** → **Pages** và bật **Enforce HTTPS**. Nếu không bật được, chứng chỉ chưa được
cấp: xóa domain ở ô Custom domain, lưu, rồi nhập lại.

Đổi domain thì sửa cả `site.url` trong `src/content/content.ts`.

## Lỗi thường gặp

| Triệu chứng | Nguyên nhân |
| --- | --- |
| Trang trắng, console 404 hàng loạt `/_next/...` | `BASE_PATH` không khớp: domain riêng thì để trống, còn `github.io` thì là `/maitrongthinh` |
| Ảnh / nhạc 404 nhưng phần còn lại chạy | Đường dẫn `public/` viết trần, không bọc `asset()` |
| CSS mất, chỉ còn HTML thô | `.nojekyll` không có trong `out/` |
| Workflow không chạy | Pages Source vẫn là "Deploy from a branch" |
| Mục GitHub biến mất khỏi trang | GitHub không trả lời lúc build, thường do rate limit — kiểm tra `GITHUB_TOKEN` có trong step `Build static export` |
| Route `/notes/...` 404 khi vào trực tiếp | `postbuild` không chạy; kiểm tra log có dòng `flatten-flight: ... mirrored` |


