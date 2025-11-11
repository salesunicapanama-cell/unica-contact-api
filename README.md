# UNICA Contact API (Vercel Serverless + Nodemailer)

## Quick Start
1) Set environment variables in Vercel (Project → Settings → Environment Variables):
- EMAIL_USER = sales.unicapanama@gmail.com
- EMAIL_PASS = Gmail App Password (16 chars)  ← 可选（若使用 Gmail 方案）
- EMAIL_TO   = Target inbox (optional, defaults to EMAIL_USER)
- SENDGRID_API_KEY = SendGrid API Key        ← 推荐（免 Gmail 专用密码）
- EMAIL_FROM = 发件人邮箱（建议与 SendGrid 单发件人一致）

2) Deploy to Vercel:
- Import this folder as a Vercel project (or `vercel` CLI)
- Node runtime is configured in `vercel.json`

3) Frontend:
- POST JSON to: `https://YOUR-VERCEL-APP.vercel.app/api/contact`
- JSON body fields: `name` (required), `email` (required), `message` (required), `phone` (optional), `_honey` (honeypot)

## Local test (optional)
Use a tool like `curl`:
```
curl -X POST https://YOUR-VERCEL-APP.vercel.app/api/contact \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test","email":"test@example.com","message":"hola"}'
```

## SendGrid 推荐流程（无需 Gmail 应用专用密码）
1) 注册 SendGrid 并完成“Single Sender Verification”，使用你的收件邮箱（如 sales.unicapanama@gmail.com）
2) 在 SendGrid 创建 API Key（仅 Mail Send 权限即可）
3) 在 Vercel 环境变量设置：
   - SENDGRID_API_KEY=你的 key
   - EMAIL_FROM=你的已验证发件邮箱（与 Single Sender 一致）
   - EMAIL_TO=收件邮箱（可同上）
4) 部署后即可发送邮件


