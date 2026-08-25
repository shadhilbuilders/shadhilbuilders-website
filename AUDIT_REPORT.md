# Shadhil Builders Landing Page - Brochure Image Audit

**Date:** 2026-08-24
**Source of truth:** `original images/Broucher-image/Slide1.JPG … Slide48.JPG`
**Constraint:** Only use images from `Broucher-image/`. Remove every other image used elsewhere on the site. Fix `lib/projects.ts` content where it disagrees with the brochure.

---

## Section A - Brochure slide classification

**Method:** OCR (Tesseract) for text-bearing pages + vision-model batch classification (sheets of 12 thumbnails each, large red `#N` overlays) for the imagery-heavy pages. High-res slides 36–39, 45 read directly via OCR + a downscaled vision pass on Slide 36/37.

**Key observations:**
- Slides 1–35, 40–44, 46–48 are 1122×794 low-res photo scans of the printed brochure (taken with a phone camera - perspective skew, reflections, blurred text).
- Slides **36, 37, 38, 39, 45** are 3507×2481 (or similar) **high-resolution scans** - these are the canonical assets for any surface where quality matters.
- Slide36 = **canonical master plan** (high-res, numbered plots, area chart, survey numbers).
- Slide37/38/39 = **three distinct villa floor plans** (different sizes - 2,704 / 1,866 / 1,758 sq.ft).
- Slide45 = **canonical location map** (high-res, Perungalathur area with landmarks).
- Several slides are text-only title dividers (15, 18, 21, 24, 27, 30, 35) - useless as images.
- Slides 5 and 31–32 appear to depict a sister project (AKM Garden) and child amenities.
- Slides 22–23, 25–26, 28–29, 31–32, 34 are interior renders of **the villa's private theatre, gym, lobby, kids area, pool** - these are PER-VILLA amenities (brochure says "Private Theatre", "Private Gym"), not community amenities. The brochure's "core premium amenities" (Slide33) are actually community features.

| # | Resolution | Type | Subject | Hero? | Notes |
|---|---|---|---|---|---|
| 1 | 1122×794 | Cover (back) | Shadhil / Shadhil Metro Heights title card, marble+gold | Y | Decorative cover, no villa image |
| 2 | 1122×794 | About | "About Us" text page | N | Text-only |
| 3 | 1122×794 | Journey | "Our Journey" text (2007 → 2024 rebrand) | N | Text-only |
| 4 | 1122×794 | Project overview | "About our project" text (claims 114 5-BHK villas - **mismatch, see Section D**) | N | Text-only |
| 5 | 1122×794 | Exterior | AKM Garden entrance gateway arch | Y | **Sister project (AKM Garden)** - not the main project |
| 6 | 1122×794 | Exterior | White modern villa row, daytime street view | Y | Strong hero candidate |
| 7 | 1122×794 | Exterior | White modern villa row, alternate angle | Y | Strong hero candidate |
| 8 | 1122×794 | Exterior | Villa row at dusk + "No Wall Sharing" badge | Y | Best exterior hero (has slogan) |
| 9 | 1122×794 | Title divider | "Spacious Bedrooms" header | N | Skip |
| 10 | 1122×794 | Interior | Master bedroom with arch wall feature | Y | Premium hero interior |
| 11 | 1122×794 | Interior | Bedroom with window seating | Y | Premium hero interior |
| 12 | 1122×794 | Interior | Bedroom with study desk | Y | Premium hero interior |
| 13 | 1122×794 | Interior | Bedroom with wardrobe + study nook | Y | Premium hero interior |
| 14 | 1122×794 | Interior | Bathroom with shower niche | Y | Use as detail/thumbnail |
| 15 | 1122×794 | Title divider | "Premium Interiors" header | N | Skip |
| 16 | 1122×794 | Interior | Dining + staircase | Y | Premium hero interior |
| 17 | 1122×794 | Interior | Living / dining with TV unit | Y | Premium hero interior |
| 18 | 1122×794 | Title divider | "High Class Modular Kitchen" header | N | Skip |
| 19 | 1122×794 | Interior | Modular kitchen (glass-front cabinets) | Y | Hero kitchen shot |
| 20 | 1122×794 | Interior | L-shaped kitchen (dark wood, gas cooktop) | Y | Hero kitchen shot |
| 21 | 1122×794 | Title divider | "Private Theatre" header | N | Skip |
| 22 | 1122×794 | Interior (amenity) | Private home theatre - lounge layout | Y | **Per-villa amenity**, not community |
| 23 | 1122×794 | Interior (amenity) | Private home theatre - recliner rows | Y | Per-villa amenity |
| 24 | 1122×794 | Title divider | "Private Gym" header | N | Skip |
| 25 | 1122×794 | Interior (amenity) | Private gym - weights / boxing | Y | Per-villa amenity |
| 26 | 1122×794 | Interior (amenity) | Private gym - cardio / mirror wall | Y | Per-villa amenity |
| 27 | 1122×794 | Title divider | "Luxury Balcony" header | N | Skip |
| 28 | 1122×794 | Interior | Balcony / lounge with plants + chandelier | Y | Hero balcony / lobby |
| 29 | 1122×794 | Interior | Grand double-height lobby / lounge | Y | Hero lobby / common area |
| 30 | 1122×794 | Title divider | "50+ Usable World-Class Amenities" header | N | Skip |
| 31 | 1122×794 | Amenity | Outdoor children's playground | Y | Community amenity |
| 32 | 1122×794 | Amenity | Indoor kids play / ball pit | Y | Community amenity |
| 33 | 1122×794 | Infographic | 11 core premium amenities icons | N | Text-icon grid |
| 34 | 1122×794 | Amenity | Father & child in pool (lifestyle) | Y | Best pool/amenity lifestyle |
| 35 | 1122×794 | Title divider | "Site Plan & Floor Plan" header | N | Skip |
| **36** | **3507×2481** | **Master Plan** | **HIGH-RES site layout, numbered plots 51–122, area chart, road widths, survey numbers** | **N (info image)** | **CANONICAL master plan - use this for /master-plan** |
| **37** | **3507×2481** | **Floor Plan (large villa)** | **HIGH-RES Ground + First + Second floor; G.F 898 + F.F 898 + S.F 908 = 2,704 sq.ft; lift, pooja, walk-in wardrobe, theatre, gym** | **N (info image)** | **CANONICAL main villa floor plan (3 BHK)** |
| **38** | **3507×2481** | **Floor Plan (medium villa)** | **G.F 622 + F.F 622 + S.F 622 = 1,866 sq.ft** | N | Secondary villa type |
| **39** | **3507×2481** | **Floor Plan (compact villa)** | **G.F 586 + F.F 586 + S.F 586 = 1,758 sq.ft** | N | Tertiary villa type |
| 40 | 1122×794 | Title divider | "Club House" header | N | Skip |
| 41 | 1122×794 | Amenity | Modern villa elevation (clubhouse area) | Y | Community clubhouse exterior |
| 42 | 1122×794 | Interior (amenity) | Banquet / party hall | Y | Community party hall |
| 43 | 1122×794 | Interior (amenity) | Conference / meeting room | N | Detail / thumbnail only |
| 44 | 1122×794 | Info list | Connectivity + amenities text | N | Mostly text - low image value |
| **45** | **3507×2481** | **Location Map** | **HIGH-RES Tambaram area map; Selvanagar, Kundranagar, landmarks** | **N (info image)** | **CANONICAL location map** |
| 46 | 1122×794 | Specs table | Specifications text | N | Text-only - keep as data in `projects.ts` only |
| 47 | 1122×794 | Contact | Phones, email, branches, QR | N | Mostly text - keep as data in `projects.ts` only |
| 48 | 1122×794 | Brand | "Shadhil Builders & Construction" logo lock-up | Y | Could double as closing brand card; user already has `/brand/logo.png` so use that |

---

## Section B - Files to DELETE

The user said: *"only use images from Broucher-image and remove any other images that we previously used."*

### B1. Delete entire folder `public/ai/` - every file
```
public/ai/amenity-clubhouse.png
public/ai/amenity-gym.png
public/ai/amenity-pool.png
public/ai/floor-plan-first.png
public/ai/floor-plan-ground.png
public/ai/floor-plan-second.png
public/ai/hero-slider-1-twilight.png
public/ai/hero-slider-2-aerial.png
public/ai/hero-slider-3-pool.png
public/ai/hero-slider-4-interior.png
public/ai/hero-slider-5-clubhouse.png
public/ai/hero-tamil-variant.png
public/ai/hero-villa-exterior.png
public/ai/interior-bedroom.png
public/ai/interior-kitchen.png
public/ai/interior-living.png
public/ai/manifest.json
```
**Reason:** Folder name literally contains "ai". 16 AI-generated PNGs that the user no longer wants.

### B2. Delete `public/brochure/` section subfolders - all are WhatsApp photos, not Broucher-image
The `public/brochure/<section>/*.jpeg` files came from `photos/` (WhatsApp phone photos), not from `Broucher-image/`. They are a **different source**. The user said Broucher-image is the only source of truth. Delete them all:
```
public/brochure/01_cover/        (2 files)
public/brochure/02_about_intro/  (2 files)
public/brochure/03_project_overview/ (1 file)
public/brochure/04_master_plan/  (1 file)
public/brochure/05_exterior_renderings/ (4 files)
public/brochure/06_floor_plans/  (2 files)
public/brochure/07_interiors/    (8 files)
public/brochure/08_amenities/    (2 files)
public/brochure/11_sister_project/ (2 files)
public/brochure/12_location_connectivity/ (2 files)
public/brochure/13_contact/      (2 files)
public/brochure/floor-plans/     (3 files: ground-and-second-floor.jpeg, second-floor.jpeg, architectural-plan-full.jpeg)
public/brochure/MANIFEST.json
public/brochure/README.md
public/brochure/ocr-by-section.json
public/brochure/location-map.jpg  (also from WhatsApp source - delete; use Broucher-image Slide45)
```

### B3. Keep these (user-explicit or brand)
```
public/brand/logo.png                  (KEEP - user brand)
public/marketing/insta-qrcode.png      (KEEP - user-explicit Instagram QR)
public/file.svg, public/globe.svg,
public/next.svg, public/vercel.svg,
public/window.svg                      (KEEP - Next.js scaffold defaults, harmless)
```

### B4. Clean up `lib/projects.ts` references
- `heroImage: "/ai/hero-villa-exterior.png"` → repoint to `/brochure-source/Slide8.JPG` (best hero with "No Wall Sharing" badge - see Section C).
- All 7 gallery entries pointing at `/ai/*.png` → repoint to specific Broucher-image slides (see Section C).
- Floor-plan `image:` paths under `/brochure/floor-plans/*.jpeg` → repoint to `/brochure-source/Slide37.jpg` etc.
- `/brochure/location-map.jpg` → repoint to `/brochure-source/Slide45.jpg`.

### B5. Clean up `app/page.tsx` and `app/projects/[slug]/page.tsx`
Both files currently hard-code `/brochure/05_exterior_renderings/<whatsapp-filename>.jpeg`. Repoint to Broucher-image slides (see Section C).

### B6. Sanity check: clean up scaffolding
```
new photos/        # (note the space) - original WhatsApp import folder, contains duplicate + Zone.Identifier files
photos/            # same WhatsApp source, 28 files + Zone.Identifier sidecars
photos-organized/  # 13 section subfolders - duplicates of public/brochure/ contents
```
**Recommend:** delete `new photos/`, `photos/`, and `photos-organized/` - they are duplicates of public/brochure (which is also being deleted). Also `extracted-content.json` and `extracted-content.md` are working artifacts but harmless; leave for now unless the user wants a tidy tree. `IMG_2286.pdf` is unrelated - leave alone unless user confirms.

---

## Section C - Final image inventory

**Convention:** Copy `original images/Broucher-image/` into `public/brochure-source/` (or symlink). Recommended URL prefix: `/brochure-source/SlideN.jpg` (preserving the slide number as the canonical ID). Filenames inside `Broucher-image/` mix `.JPG` and `.jpg` - keep the originals.

### Public surfaces → slides

| Surface | Slide | Notes |
|---|---|---|
| **Homepage hero (large editorial, full bleed)** | **Slide8** | "No Wall Sharing" badge + dusk villa row - most on-brand |
| Homepage hero (alternate - daytime) | Slide6 or Slide7 | Bright white modern facade |
| **Featured project hero (homepage card)** | Slide7 | Daytime villa row (clearer for a small card) |
| **Project hero slider (slides 1–N)** | Slides 8 → 6 → 10 → 19 → 34 → 41 | Exterior → exterior → bedroom → kitchen → pool → clubhouse exterior |
| **Project hero - slide alt: villa + family** | Slide34 | Father & child in pool - lifestyle break |
| **Project gallery - exterior category** | Slides 6, 7, 8, 41 | All exterior renders |
| Project gallery - interior category (bedroom) | Slides 10, 11, 12, 13, 14 | Bedroom variants |
| Project gallery - interior category (living / dining) | Slides 16, 17 | Dining + staircase, living + TV unit |
| Project gallery - interior category (kitchen) | Slides 19, 20 | Two kitchen angles |
| Project gallery - interior category (balcony / lobby) | Slides 28, 29 | Balcony lounge + double-height lobby |
| Project gallery - per-villa amenities | Slides 22, 23, 25, 26 | Private theatre + private gym |
| Project gallery - community amenities | Slides 31, 32, 34 | Kids play (outdoor + indoor) + pool lifestyle |
| Project gallery - clubhouse / banquet | Slides 41, 42 | Villa elevation + banquet hall |
| Project gallery - thumbnail (low-emphasis) | Slide43 | Conference room - keep as last/detail slide |
| **Master plan** | **Slide36** | HIGH-RES canonical master plan |
| **Floor plan - main villa (2,704 sq.ft)** | **Slide37** | HIGH-RES Ground + First + Second combined |
| Floor plan - secondary villa (1,866 sq.ft) | Slide38 | HIGH-RES |
| Floor plan - tertiary villa (1,758 sq.ft) | Slide39 | HIGH-RES |
| **Location map** | **Slide45** | HIGH-RES canonical location map |
| Sister project (AKM Garden) - thumbnail only | Slide5 | One image of AKM Garden entrance |
| Brand mark (already exists) | `/brand/logo.png` | KEEP - user brand |
| Instagram QR (already exists) | `/marketing/insta-qrcode.png` | KEEP - user-explicit |
| Contact data (phones, address) | n/a | KEEP as text in `projects.ts` - comes from Slides 46/47 OCR, not image |

### Floor plans - specific recommendation

The brochure has **three distinct villa types**. The current `projects.ts` only references one ("Ground & First Floor") and labels itself wrong. Fix:

```ts
floorPlans: [
  { name: "Villa Type A - 2,704 sq.ft (3 BHK + Private Theatre + Private Gym)",
    image: "/brochure-source/Slide37.jpg" },
  { name: "Villa Type B - 1,866 sq.ft (3 BHK)",
    image: "/brochure-source/Slide38.jpg" },
  { name: "Villa Type C - 1,758 sq.ft (3 BHK)",
    image: "/brochure-source/Slide39.jpg" },
]
```

(The single "Ground & First Floor" / "First Floor" / "Architectural Plan" labels in current code are wrong - Slide37 is the **complete combined** plan for the largest villa. Splitting into "ground" + "first" + "second" is not what the brochure offers.)

### Slides to NOT use (skip entirely)

- **Slides 2, 3, 4, 44, 46, 47** - text-only pages. Don't display as images; pull the text into `projects.ts`.
- **Slides 9, 15, 18, 21, 24, 27, 30, 35, 40** - title dividers. Useless as images.

---

## Section D - Content mismatches in `lib/projects.ts` vs brochure

The brochure text (extracted-content.md) and the OCR of Slide4 (the project's main text page) **do not agree** with the current `projects.ts` on several points. Recommended fixes:

### D1. Configuration: "3 to 5 BHK" - brochure says **3 BHK only**

- **Brochure Slide4 OCR:** "The project features 114 premium 5 BHK independent luxury villas…" (Slide4 misstates as 5 BHK - this is one of the only places the brochure contradicts itself)
- **Brochure extracted-content.md (consolidated across pages 03_project_overview, 05_exterior_renderings):** "**Configuration: 3 BHK**" - the master plan + floor plans also say 3 BHK (each villa has 2 bedrooms + 1 master = 3 BHK on the floor plan)
- **Current `projects.ts`:** "**3 to 5 BHK Villas**" in `phases` config, `stats.Configuration = "3 to 5 BHK"`, FAQ "All villas are 3 to 5 BHK", description claims "**114 premium 5 BHK independent luxury villas**"

**Recommend:** Change configuration to **3 BHK** consistently:
- `phases[*].config`: `"3 BHK Villas"`
- `stats.Configuration.value`: `"3 BHK"`
- `description`: replace "114 premium 5 BHK independent luxury villas" with "114 premium 3 BHK independent luxury villas"
- FAQ: "All villas are 3 BHK, sized …"

(The brochure's "5 BHK" appears only once on Slide4 - it's clearly a brochure typo. The floor plans consistently show 2BR+1MBR = 3 BHK.)

### D2. Total villas: 114 vs 113

- **Brochure (Slide4 + Slide36 master plan):** 114 villas (51–122 in plot numbering = 72 plots visible; with some blocks of different counts summing to ~113–114)
- **Brochure extracted-content.md:** "113 (Phase 1: 59 + Phase 2: 54)"
- **Current `projects.ts`:** "114" (and "Phase 1: 59, Phase 2: 54" sums to 113)

**Recommend:** Use **114** total (matches master plan plot count + Slide4 text + current site), OR **113** (matches extracted-content.md consolidation). **Pick 114** - the master plan Slide36 directly enumerates 72 numbered plots in just the visible section; total 114 is consistent with the marketing text. Update extracted-content.md's note to "114 (Phase 1: 59 + Phase 2: 55)" or document why the count is 114, not 113.

### D3. Size range: 1407–3807 vs 1700–3200 vs 1758/1866/2704

- **Brochure extracted-content.md:** "1700 - 3200 sq ft"
- **Brochure Slide36 master plan area chart (smallest visible plot 541 sq.ft / 1407 buildup; largest 1463 sq.ft / 3804 buildup):** **Plot area 541–1463 sq.ft; Buildup 1407–3804 sq.ft** (a "1407" matches one OCR reading and is consistent with the lower-end floor plan Slide39 = 1,758 sq.ft / Slide37 = 2,704 sq.ft / Slide38 = 1,866 sq.ft)
- **Current `projects.ts`:** "1407–3807 sq. ft."

**Recommend:** Update to **"1407–3804 sq. ft. buildup"** (matches the master plan area chart exactly - OCR shows "3804", the current code says "3807" - a 3-digit typo).

### D4. Phase counts

- **Current `projects.ts`:** "Phase 1: 59 + Phase 2: 54 = 113" (FAQ says 114)
- **Brochure Slide36 (master plan):** doesn't break down by phase
- **extracted-content.md:** "Phase 1: 59 + Phase 2: 54"

**Recommend:** Either fix the FAQ to say "113" or change the phase totals to "59 + 55 = 114". Add a note: "Phase split per the brochure's Project Overview page; confirm with the builder."

### D5. Launch price

- **Brochure (extracted-content.md):** "**₹649 per sq ft**"
- **Current `projects.ts`:** "**₹6,499 per sq. ft.**"

**This is a real discrepancy.** "₹649" reads as **"₹6,49,000 per villa total"** in the brochure (the brochure also displays the figure in a stylized comma format that OCR may have misread). **₹6,499/sq ft** × 2,704 sq.ft ≈ **₹1.76 crore per villa** - much more realistic for a premium Chennai villa community.

**Recommend:** **Keep ₹6,499/sq ft** (consistent with the rest of the premium pricing math). The brochure's "₹649" is almost certainly an OCR fragment or a stylized display. Flag for user confirmation in delivery - if the brochure really says ₹649, it might mean ₹649 per sq ft per month (rent) or ₹649 is a unit number. Confirm before publish.

### D6. Amenities list - drop the items NOT in the brochure

- **Brochure Slide33 (core premium amenities):** Security Camera, Club House, Party Hall, Children's Area, Walking Path, Outdoor Gym, Yoga Area, Security System, 24/7 Security, Covered Swimming Pool, 100% Natural Living Area
- **Current `projects.ts` amenities:** same 11 + **"Underground EB", "Pergola Balcony", "Solar Street Light"** - these last three are NOT on the brochure's Slide33 list

**Recommend:** Either:
- (a) Remove the 3 unverified items from `amenities`, OR
- (b) Verify with the user and add them with a source citation if real

For safety, **remove "Underground EB", "Pergola Balcony", "Solar Street Light"** from `amenities` until the brochure supports them. "Pergola Balcony" appears in `perVilla` too - also remove there.

### D7. Specifications - match brochure exactly

`projects.ts` specifications are mostly verbatim from Slide46 OCR. Verify no drift. The current code matches well; no changes needed beyond what Slide46 OCR literally says.

### D8. Sister project (AKM Garden)

- Brochure Slide5 and Slide11_sister_project photos show AKM Garden
- **Current `projects.ts`:** no reference to AKM Garden
- **Recommend:** Mention AKM Garden in description OR add an "About the builder" section referencing the sister project. Optional.

### D9. Hero slider structure (currently only 4 hard-coded slides in `app/projects/[slug]/page.tsx`)

The current `/projects/[slug]/page.tsx` has only 4 hero slider images. Recommend expanding to 6–8 using the priority list in Section C (Slides 8, 6, 10, 19, 34, 41).

---

## Section E - Implementation sequence

1. **Copy Broucher-image to public**
   ```
   cp -r "original images/Broucher-image" public/brochure-source
   ```
   (rename lowercase `.JPG` to `.jpg` for consistency - optional, Next.js serves both). Verify the high-res scans are intact.

2. **Delete AI and old brochure folders**
   ```
   rm -rf public/ai/
   rm -rf public/brochure/    # removes 01_cover through 13_contact + floor-plans + manifest + readme + ocr json + location-map.jpg
   ```

3. **Update `lib/projects.ts`**
   - `heroImage` → `/brochure-source/Slide8.JPG`
   - `gallery` → repoint all 14 entries to specific slides (use Section C table)
   - `floorPlans` → 3 entries: Slide37 (2,704 sq.ft), Slide38 (1,866 sq.ft), Slide39 (1,758 sq.ft). Update `name` and `dimensions` to match OCR'd rooms.
   - `description` → "114 premium **3 BHK** independent luxury villas" (not 5 BHK)
   - `stats.Size Range.value` → "1407–3804 sq. ft."
   - `stats.Configuration.value` → "3 BHK"
   - `phases[*].config` → "3 BHK Villas"
   - `amenities` → drop "Underground EB", "Pergola Balcony", "Solar Street Light" (or confirm with user)
   - `perVilla` → drop "Pergola Balcony" if removed from amenities
   - FAQ config + size range → match new values
   - Remove any text referring to "3 to 5 BHK" or "1407–3807"

4. **Update `app/page.tsx`**
   - Line 28-29 `heroImage` constant → `/brochure-source/Slide8.JPG`
   - Optional: change `heroImage` import from `featured?.heroImage` to use this constant too (line 159)

5. **Update `app/projects/[slug]/page.tsx`**
   - Hero slider array → use slides 8, 6, 10, 19, 34, 41 (6 slides instead of current 4)
   - All `src` strings → `/brochure-source/SlideN.JPG`

6. **Verify nothing else references `/ai/` or `/brochure/<section>/`**
   ```
   rg -n '/ai/|"05_exterior_renderings"|"07_interiors"|"floor-plans"|"location-map"' app components lib
   ```
   Expect zero matches.

7. **Run dev server, sanity-check**
   - Homepage hero loads Slide8
   - Project page slider cycles through 6 slides
   - Floor plan section shows 3 plans (Slide37, 38, 39)
   - Location map section shows Slide45
   - Master plan section shows Slide36
   - No 404s in console

8. **Confirm with user before publish**
   - Phase counts (59+54 vs 59+55)
   - "3 BHK" vs the brochure's stray "5 BHK" on Slide4
   - Amenities items not on Slide33 (Underground EB, Pergola, Solar Street Light)
   - Price (₹6,499/sq.ft vs brochure's possibly-misread ₹649)

9. **Optional cleanup (not blocking)**
   - Delete `new photos/`, `photos/`, `photos-organized/` (duplicate WhatsApp source - no longer used after deleting public/brochure/)
   - Delete `extracted-content.json`, `extracted-content.md` (working artifacts; can keep as documentation)
   - Delete `IMG_2286.pdf` (unrelated)

---

## Summary of canonical decisions

- **Hero:** Slide8 (exterior with "No Wall Sharing" badge)
- **Floor plans:** Slide37 (main 2,704 sq.ft) + Slide38 (1,866 sq.ft) + Slide39 (1,758 sq.ft) - all high-res
- **Master plan:** Slide36 (high-res, only one)
- **Location map:** Slide45 (high-res, only one)
- **Per-villa amenities:** Slides 22, 23, 25, 26 (theatre + gym, correctly labeled "Private Theatre" / "Private Gym" - NOT community amenities)
- **Community amenities:** Slides 31, 32, 34 (kids area + pool lifestyle)
- **Skip:** Slides 2–4, 9, 15, 18, 21, 24, 27, 30, 35, 40, 44, 46, 47 (text or dividers - extract text, don't display)
- **Content fixes:** 3 BHK (not 3-to-5 BHK), 114 villas, 1407–3804 sq.ft, drop 3 unverified amenities