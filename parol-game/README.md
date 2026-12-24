# Parol O‘yini — Telegram Mini App & Vercel

30 ta aqlli, bir-biriga bog‘liq qoidadan iborat o‘zbekcha **The Password Game** talqini.
- **Tech Stack:** React 18 + Vite + TypeScript + Tailwind CSS
- **Performance:** 60 FPS GPU animatsiyalar, tashqi API’larsiz, bir zumda yuklanadi
- **Telegram Mini App:** `HapticFeedback`, avtomatik Dark/Light mavzu va bir bosishda natijani ulashish

## Tezkor ishga tushirish (Lokal)

```bash
npm install
npm run dev
```

## Vercel’ga joylash

1. Loyihani GitHub repository’ga yuklang.
2. [vercel.com](https://vercel.com) → **Add New Project** → repository’ni tanlang.
3. **Framework Preset:** `Vite` (avtomatik aniqlanadi).
4. **Deploy** tugmasini bosing — 1 daqiqada tayyor HTTPS havola chiqadi!

## Telegram Bot (@BotFather) ga ulash

1. Telegram’da `@BotFather` ga kiring → `/newbot` orqali bot yarating.
2. `/newapp` yoki **Bot Settings → Menu Button → Configure Menu Button** ga kiring.
3. Vercel bergan HTTPS havolangizni kiriting.
4. Tayyor! Botni ochib o‘yinni sinab ko‘ring.
