This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
# Tiếng Hàn Thu Huế

Ứng dụng Next.js luyện thi TOPIK. Dữ liệu runtime được lưu trong thư mục `json/`, không cần dịch vụ database bên ngoài.

## Dữ liệu nội bộ

- `json/Listen.json`, `json/Reading.json`: câu hỏi structured/legacy và đáp án.
- `json/quiz-sets.json`: metadata bộ đề và audio.
- `json/quiz-results.json`: lịch sử làm bài.
- `json/classes.json`, `json/class-members.json`: lớp học và thành viên.

Các API server ghi JSON bằng file tạm rồi rename atomic để tránh file dở dang khi ghi.

## Chạy dự án

```bash
pnpm install
pnpm dev
```

Nếu có file export dữ liệu cũ, có thể dùng script import JSON trước khi chạy production.
