# Pitchpage — MVP (Phase 1)

Next.js 15 · Tailwind CSS 4 · Supabase · Vercel

## Ինչ կա ներսում

| Էջ | Ինչ է անում |
|---|---|
| `/` | Landing page (Option A դիզայն), աշխատող rate calculator |
| `/login` | Մուտք Google-ով կամ email link-ով (առանց password-ի) |
| `/onboarding` | Username, անուն, niche, social հղումներ |
| `/dashboard` | Link, դիտումներ (7/30 օր), հայտեր, «Finish your page» checklist |
| `/dashboard/profile` | Նկար, bio, ցուցանիշներ, վիդեոներ (TikTok/IG/YouTube embed), գներ |
| `/dashboard/inquiries` | Բրենդների հայտեր, read/archive, reply email-ով |
| `/dashboard/tools` | Deal tools՝ գնի հաշվարկ (Pro mode-ով), առաջարկի ստուգում, AI պատասխան բրենդին |
| `/[username]` | Creator-ի հանրային էջը + «Book a collab» ձև + դիտումների հաշվարկ |
| `/terms`, `/privacy`, `/refunds`, `/cookies` | Իրավական էջեր (Lemon Squeezy-ի հաստատման համար պետք են) |

## Գործարկում (քայլ առ քայլ)

### 1. Supabase
1. Բացիր [supabase.com](https://supabase.com) → **New project**։
2. **SQL Editor → New query** → պատճենիր `supabase/schema.sql`-ի ամբողջ պարունակությունը → **Run**։
3. **Project Settings → API** բաժնից վերցրու `Project URL` և `anon public` key։
4. **Authentication → URL Configuration**
   - Site URL: `http://localhost:3000` (հետո՝ քո դոմենը)
   - Redirect URLs: `http://localhost:3000/auth/callback` և `https://ՔՈ-ԴՈՄԵՆԸ/auth/callback`
5. Google login-ի համար՝ **Authentication → Providers → Google** (պետք է Google Cloud-ում OAuth Client ստեղծել)։ Email link-ը աշխատում է առանց լրացուցիչ կարգավորման։

### 2. Լոկալ
```bash
npm install
cp .env.example .env.local   # լրացրու Supabase-ի URL-ը և key-ը
npm run dev                   # http://localhost:3000
```

### 3. Vercel
1. Կոդը դիր GitHub-ում → [vercel.com](https://vercel.com) → **Add New Project** → ընտրիր repo-ն։
2. **Environment Variables**-ում ավելացրու նույն 3 փոփոխականները (`NEXT_PUBLIC_SITE_URL`՝ Vercel-ի հասցեով)։
3. **Deploy**։ Դոմենը գնելուց հետո՝ **Settings → Domains**։

## Creator Deal Assistant-ից ինչ է տեղափոխված
- Գնի հաշվարկի բանաձևը (`lib/pricing-core.ts`)՝ basic և pro mode
- Առաջարկի ստուգում՝ Underpaid / Fair / Good deal + counter գին
- AI պատասխան բրենդին՝ **միայն OpenAI** (Groq/Hugging Face հանված են), առանց key-ի՝ template
- Հանված են՝ Express սերվերը, սեփական auth-ը, Vite-ը, GSAP-ը

`supabase/schema.sql`-ը կարելի է աշխատեցնել հին նախագծի վրա. հին դատարկ `profiles` աղյուսակը կփոխարինվի, իսկ գոյություն ունեցող օգտատերերը կստանան profile և կկարողանան մուտք գործել email link-ով։

## Կարևոր նշումներ
- **Plan-ը (free/pro)** օգտատերը ինքը փոխել չի կարող (DB trigger-ը արգելում է)։ Այն կփոխի միայն վճարման webhook-ը (Փուլ 2՝ Lemon Squeezy)։
- **Free plan**-ում max 5 վիդեո (ստուգվում է DB-ում)։
- **Երկրի analytics**-ը (`x-vercel-ip-country`) աշխատում է միայն Vercel-ում, լոկալ՝ դատարկ կլինի։
- Ցուցանիշները (followers, views) MVP-ում creator-ը լրացնում է ձեռքով։

## Հաջորդ քայլեր (Փուլ 2)
- Lemon Squeezy վճարումներ + webhook → `plan` դաշտ
- Email ծանուցում նոր հայտի մասին (Resend)
- Մանրամասն analytics և live alert-ներ (Pro)
- Rate calculator dashboard-ում՝ իրական տվյալներով, media kit PDF
- Deals feed, AI pitch
