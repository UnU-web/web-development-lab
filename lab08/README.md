# Лаб 08. Bootstrap ба Tailwind CSS

## Ажиллуулах

- Bootstrap: `bootstrap/index.html`
- Tailwind: `tailwind/index.html`
- Tailwind build: `npm install`, дараа нь `npm run build`

## Харьцуулалт

| Үзүүлэлт | Bootstrap | Tailwind |
|---|---|---|
| CSS | 229.8 KB (gzip 31.4) | 17.5 KB (gzip 4.4) |
| JavaScript | 80.0 KB (gzip 23.9) | 1.5 KB (gzip 0.6) |
| HTML | 13.5 KB (gzip 3.4) | 17.7 KB (gzip 3.6) |
| Нийт | 323.2 KB (gzip 58.7) | 36.7 KB (gzip 8.7) |
| Нэг card-ын class тоо | 35 (29 давхардаагүй) | 76 (60 давхардаагүй) |
| Lighthouse Performance | | |
| Lighthouse Accessibility | | |
| Lighthouse Best Practices | | |
| Lighthouse SEO | | |

Зураг, видео, фонт хоёр хуудсанд ижил тул хэмжээнд оруулаагүй.

## Дүгнэлт

Tailwind хувилбарын HTML, CSS, JavaScript нийлээд Bootstrap хувилбараас ойролцоогоор 9 дахин бага (gzip-ээр 7 дахин) байна. Учир нь Tailwind build зөвхөн ашигласан class-уудыг CSS файлд оруулдаг, харин CDN-ээс Bootstrap бүтнээрээ ачаалагддаг. Нөгөө талаас Tailwind-д нэг card дээр илүү олон class бичдэг тул HTML уншихад төвөгтэй. Bootstrap нь navbar, form validation зэрэг бэлэн компоненттой тул эхлэхэд хурдан боловч 3D flip хийхэд өөрийн CSS бичих шаардлагатай болсон. Жижиг хэмжээ, өөрийн дизайн чухал бол Tailwind, хурдан бэлэн хуудас хийх бол Bootstrap тохиромжтой.
