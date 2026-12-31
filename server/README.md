# وصل کردن DIGINEWSRA AI به هوش مصنوعی واقعی

سایت روی GitHub Pages است و هر فایلی در آن برای همه قابل دیدن است. برای همین کلید در سایت نیست؛ یک واسط کوچک در Cloudflare (رایگان) کلید را نگه می‌دارد و سایت فقط با آن حرف می‌زند.

1. در dash.cloudflare.com وارد شو، به Workers & Pages برو و یک Worker تازه به نام `diginewsra-ai` بساز.
2. Edit code را بزن، همه‌ی متن `worker.js` را جای کد نمونه بگذار و Deploy کن.
3. در Settings و بعد Variables and Secrets این‌ها را اضافه کن:
   - `AI_KEY` از نوع **Secret**: کلید سرویس هوش مصنوعی.
   - `AI_URL` از نوع Text: آدرس پایه‌ی همان سرویس که به `/v1` یا شبیه آن ختم می‌شود (سرویس باید با قالب OpenAI سازگار باشد).
   - `AI_MODEL` از نوع Text: نام مدل.
   - `ORIGINS` از نوع Text: `https://yaol00g-web.github.io`
4. آدرس Worker را (مثل `https://diginewsra-ai.NAME.workers.dev`) در `ai.html` جلوی `endpoint` بگذار:
   `window.DGN_AI = { endpoint: 'https://diginewsra-ai.NAME.workers.dev' };`

نکته‌ها:
- در سرویس هوش مصنوعی برای کلید سقف هزینه بگذار. واسط هم برای هر کاربر حدود ۱۲ پیام در دقیقه اجازه می‌دهد، ولی جای سقف هزینه را نمی‌گیرد.
- اگر `workers.dev` روی اینترنت بازدیدکننده‌ها باز نشد، در Settings و بعد Domains & Routes یک دامنه‌ی شخصی به Worker وصل کن.
- اگر واسط قطع شود، چت خودش از بانک گوشی سایت جواب می‌دهد.
