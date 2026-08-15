# GreenMate Storefront (FE) — Bản đồ Production Thương mại

> **Vai trò:** Web khách hàng — trải nghiệm mua sắm thật, chuẩn thương mại (như Coolmate).
> **Đồng bộ hệ thống:** đây là 1 trong 3 repo. Quyết định chung + đích tổng nằm ở **`tipjs/PRODUCTION-BLUEPRINT.md`** (master). File này chỉ đặc tả phần **storefront**.

---

## 0. CÁCH DÙNG (chống rà vô hạn)

1. Rà soát = đối chiếu file này + `.cursor/rules/production-dod.mdc` → **PASS / FAIL**, không mở hạng mục mới.
2. Mỗi domain có **DoD cố định**; xanh hết = XONG, không đụng lại.
3. Ý tưởng ngoài DoD → §8 Backlog, không tính là "lỗi".
4. Dịch vụ ngoài (CDN/Cloudflare/analytics trả phí) → **bạn duyệt trước**.

> Đích thực tế: **trải nghiệm nhanh + đúng dữ liệu (giá/voucher/stock từ API) + bảo mật (không lộ secret) + không regress Web Vitals.** Đạt là go-live được.

---

## 1. QUYẾT ĐỊNH CHUNG ĐÃ CHỐT (khóa — theo master tipjs §1.1)

| # | Quyết định | Ảnh hưởng FE |
|---|-----------|--------------|
| 1 | **Single-shop** | Không UI chọn shop; 1 cửa hàng |
| 2 | **Payment adapter-ready** (COD giờ) | Checkout hiển thị COD; chừa chỗ chọn phương thức khi có gateway |
| 3 | **Ship nhập tay** | Hiển thị phí ship từ API; không widget hãng ship |
| 4 | **Đổi/trả → Phase 2** | Order history chưa có nút đổi/trả giai đoạn đầu |
| 5 | **Observability = nội bộ** | Web Vitals report nội bộ/log; KHÔNG gắn analytics ngoài chưa duyệt |
| 6 | **Quy mô nhỏ năm đầu** | Không tối ưu quá sớm (virtual list, prefetch phức tạp) trừ khi cần |

**Nguyên tắc bất biến:** Backend là nguồn sự thật. FE **không** tự tính giá/voucher/stock — luôn dùng field API đã enrich (`.cursorrules §XVII`).

---

## 2. KIẾN TRÚC MỤC TIÊU (FE layer)

```
Khách ─► Server Component ─► lib/api/*  ─► tipjs (x-api-key server-only)
                │                          └─ cache 'use cache' + tag (catalog)
                ├─ Client interactive ─► Server Action (lib/actions/*) ─► lib/api ─► tipjs
                │                          └─ revalidateTag sau mutation
                └─ Cart/Checkout/Profile ─► no-store + <Suspense>
```

**Bất biến:**
- Không `fetch(tipjs)` + secret/token từ `'use client'`.
- Catalog = `'use cache'` + tag; cart/checkout/profile = `no-store`.
- Mutation qua Server Action + Zod, không tin client.
- Responsive **2 tầng** mobile-first + `lg:` (KHÔNG `md:` đổi layout).

---

## 3. TRẠNG THÁI HIỆN TẠI

- ✅ SSR catalog, hero LCP (`HeroSectionBlock` + priority), cache tag, mapper tách riêng.
- ✅ PDP slug (`getProductBySlug` `'use cache'`), vừa bỏ double-fetch + `no-store` redirect.
- ✅ Giá/voucher hiển thị từ field enrich (không tự `.find()`).
- 🟡 Cart/checkout UX, auth user — có nền, cần rà đủ.
- ⬜ Order history, đánh giá, SEO nâng cao (sitemap/robots), a11y.

---

## 4. BẢN ĐỒ DOMAIN (FE) — DoD cố định

> ✅ đạt · 🟡 một phần · ⬜ chưa · ⛔ hoãn

### A. API layer & an toàn secret — ✅
- [x] Đọc qua `lib/api/*` (Server Component); mutation qua `lib/actions/*`
- [x] `API_KEY` server-only; không `NEXT_PUBLIC_*` cho secret
- [x] Xử lý 401 refresh 1 lần; 403 blocked → session-clear
- [ ] Rà: không còn client component nào gọi `lib/api` trực tiếp

### B. Catalog rendering (Home/PLP/PDP) — 🟡
- [x] `'use cache'` + tag; parallel fetch (`Promise.all`) tránh waterfall
- [x] Hero LCP priority; skeleton khớp kích thước
- [ ] PLP filter/sort URL-state + `useTransition` (shareable URL)
- [ ] Search `?q=` — `revalidate` ngắn hoặc Suspense (không cache nhầm filter)

### C. Hiển thị Giá & Voucher — ✅
- [x] Dùng `product_price_min`, `has_voucher_discount`, `active_voucher`
- [x] Strip voucher chỉ khi `has_voucher_discount` (`lib/productVoucher`)
- **Bất biến:** nhãn marketing không lệch mã `active_voucher`.

### D. Cart & Checkout UX — 🟡
- [x] Cart/checkout `no-store`
- [x] **Cart state ownership** (`lib/cart/cartOwnership.js`): guest = localStorage · user = tipjs `/cart` · Zustand chỉ mirror badge/UI tạm; login/logout/place-order clear Soft Nav list rồi sync đúng nguồn — **không** heuristic “list dài hơn thắng”
- [ ] Optimistic cart badge (`useOptimistic` + `useTransition`)
- [ ] Checkout: form ít bước, validate inline SĐT VN, hiển thị phí ship (nhập tay từ API)
- [ ] COD hiển thị rõ; **chừa chỗ** chọn phương thức (adapter tương lai — quyết định #2)
- [ ] Idempotency-Key gửi kèm khi đặt đơn; UI "đang xử lý đơn"

### E. Auth user · Profile · Address — 🟡
- [x] Login/logout Server Action, cookie httpOnly, refresh
- [x] **Guest checkout** — `/cart` không bắt login (như Coolmate); đặt hàng guest qua `guestPlaceOrderAction` → tipjs `POST /checkout/guest/order` (rate limit IP)
- [x] **Guard tài khoản** — `/tai-khoan`, `/tai-khoan/don-hang` qua `proxy.js` + `requireUserSession` (không chỉ ẩn nút header)
- [ ] Địa chỉ CRUD (user đã login), validate SĐT/địa chỉ VN
- [ ] Đổi mật khẩu / quên mật khẩu (nếu cần)

### F. Order history (khách) — ⬜ (Phase 1)
- [ ] Danh sách đơn + chi tiết (gọi `/order/my`)
- [ ] Trạng thái giao-tay: pending→confirmed→shipping→delivered/cancelled
- ⛔ Nút đổi/trả — Phase 2 (quyết định #4)

### G. Đánh giá sản phẩm — ⬜ (Phase 2)
- [ ] Hiển thị + gửi đánh giá (comment), sanitize HTML

### H. SEO & Discoverability — 🟡 (Phase 1)
- [x] Metadata cơ bản mỗi page (title/description/OG)
- [ ] `generateMetadata` PDP async từ SP thật
- [ ] `sitemap.js` + `robots.js` theo `NEXT_PUBLIC_SITE_URL`
- ⛔ JSON-LD nâng cao — sau khi có nội dung thật (§II .cursorrules)

### I. Performance / Core Web Vitals — 🟡
- [x] Hero priority, `<Image>` sizes/quality nhất quán SSR/client
- [x] SSR static + client overlay (`invisible` không `hidden`)
- [ ] Bundle route chính < 150KB gzip (`ANALYZE=true`)
- [ ] LCP < 2.5s · CLS < 0.1 · INP < 200ms (đo Slow 4G trước go-live)

### J. UI consistency & Responsive — 🟡
- [x] Token `lib/shared/breakpoints.js`; 2 tầng mobile/`lg:`
- [ ] Tái dùng component chung (`common|product|ui`) — không fork UI cùng vai trò
- [ ] Test 375/768/1024/1280; touch target ≥ 44px mobile

### K. Error / Loading / Empty states — 🟡
- [x] `loading.js` + `error.js` route quan trọng, tiếng Việt
- [ ] Empty state rõ ràng (giỏ trống, không kết quả) — không grid trống im lặng

### L. Observability (client) — ⬜ (nội bộ, quyết định #5)
- [ ] `useReportWebVitals` → log nội bộ (không analytics ngoài chưa duyệt)
- [ ] Error boundary route commerce + message tiếng Việt

---

## 5. GAP so với chuẩn Coolmate (FE)

1. **Order history + đánh giá** (F, G) — khách cần theo dõi đơn & tin tưởng.
2. **SEO** (H) — không có sitemap/metadata thật = khó được tìm thấy.
3. **Checkout UX hoàn chỉnh** (D) — optimistic, validate, trạng thái đơn.
4. **Web Vitals đo thật** (I) — chưa verify số trước go-live.

---

## 6. ROADMAP (đồng bộ Phase master)

**Phase 0 — GO-LIVE:** rà PASS `production-dod.mdc`; guest checkout + user checkout COD; guard `/tai-khoan` (không guard `/cart`); Web Vitals không regress rõ.
**Phase 1:** Order history (F) · SEO cơ bản (H) · checkout UX (optimistic, phí ship) (D) · Web Vitals report nội bộ (L).
**Phase 2:** Đánh giá SP (G) · nút đổi/trả (F) · bundle/Web Vitals ≥ 90 (I).
**Phase 3 (theo ngưỡng):** virtual list khi list > 50, prefetch instant navigation, CDN *(bạn duyệt)*.

---

## 7. DEFINITION OF DONE (FE — đích cố định)

Nguồn chuẩn: `.cursor/rules/production-dod.mdc` (always-on). Một Phase XONG khi toàn bộ mục áp dụng PASS:
- [ ] Không gọi tipjs/secret từ `'use client'`; cache đúng bảng §IV-E
- [ ] Giá/voucher/stock từ API enrich — không tự tính
- [ ] Mọi `<Image>` có sizes/quality; hero priority; skeleton khớp (không CLS)
- [ ] `loading.js`+`error.js` route quan trọng; responsive 2 tầng test 375/768/1024/1280
- [ ] Cookie httpOnly+secure(prod); build `standalone`; khác dev/prod chỉ qua env
- [ ] Xóa `MOCK_*` trên production path

> Xanh hết Phase hiện tại = DỪNG. Ý tưởng thêm → §8.

---

## 8. BACKLOG CÂN NHẮC (cần bạn duyệt)

- Analytics/monitoring ngoài (GA, Posthog) — hiện chỉ web-vitals nội bộ
- CDN/Cloudflare cho ảnh & tĩnh (khi traffic đọc lớn)
- Virtual list, View Transitions, animation nâng cao
- PWA / offline (nếu cần)

---

## 9. LIÊN KẾT

- **Master (đích tổng + quyết định chung):** `tipjs/PRODUCTION-BLUEPRINT.md`
- Cách làm chi tiết: `greenmate_fe/.cursorrules` + `.cursor/rules/production-dod.mdc`
- Admin đồng bộ: `greenmate_admin/PRODUCTION-BLUEPRINT.md`

> Cập nhật: sửa file này (đích FE) + `.cursorrules` (cách làm). Không tạo map trùng lặp.
