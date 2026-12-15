# Ôn tập HK1 lớp 8 — Đề Thám School - From teachers with love

Ứng dụng ôn tập cuối học kì 1 lớp 8 (React + Vite + Tailwind). Mỗi lần `git push` lên nhánh `main`, Vercel sẽ tự build và cập nhật link.

## Chạy thử trên máy
```
npm install
npm run dev
```

## Build
```
npm run build   # kết quả: dist/index.html
```

## Sửa nội dung
- `src/data/subjects.ts`: danh sách môn học, thứ tự các môn
- `src/data/tiengAnhData.ts`: Tiếng Anh 8
- `src/data/extras.ts`: Toán, Ngữ văn và phần bổ sung cho KHTN, Công nghệ, Lịch sử, Địa lí (có hình SVG ở trường `figure`)
- `src/data/*.ts` còn lại: các môn gốc (Tin học, GDCD, ...)
