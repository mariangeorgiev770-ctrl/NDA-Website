# AI-generated imagery

Generated with the built-in `image_gen` tool. Original PNGs are preserved in `assets/originals/`; AVIF and WebP delivery versions are encoded with Sharp. No external stock images or client photographs were used.

## Boutique hotel

Original: `assets/originals/luxury-hotel.png`
Delivery: `assets/luxury-hotel-{768,1536}.{avif,webp}`

Exact generation prompt:

Use case: photorealistic-natural. Asset type: luxury digital agency website hero photograph and boutique hospitality concept portfolio background. Produce a genuinely photoreal, premium architectural editorial photograph for a sophisticated boutique hotel in the Bulgarian Rhodope Mountains. Cinematic blue-hour dusk, a low-slung elegant modernist hotel built from deep charcoal stone and smoked oak, refined brushed warm-gold architectural lights glowing softly through panoramic windows, quiet forest and distant dark mountain silhouettes. Frame as a wide panoramic landscape image 3:2: building and warm light on right half, broad uncluttered deep slate-blue twilight sky and dark distant mountains on left half to provide legible negative space for white web headline. A restrained reflection or hint of pool may add depth, no people. Deep charcoal, warm gold, stone, black spruce. Full-scale realistic exterior, impeccable architectural photography, natural materials and lighting, exquisite understated luxury, editorial magazine shot, beautiful exposure while keeping white text-readable darker left third. Absolutely no text, typography, logos, watermarks, borders, UI, surreal details, fantasy.

## Dental reception

Original: `assets/originals/luxury-dental.png`
Delivery: `assets/luxury-dental-{768,1536}.{avif,webp}`

Exact generation prompt:

Use case: photorealistic-natural. Asset type: luxury dental clinic branding concept portfolio photograph for an independent design agency. Create a beautiful genuinely photoreal editorial architectural photograph of a premium contemporary dental clinic reception in Sofia, Bulgaria. Refined confident hospitality: softly sculptural ivory limestone reception desk, richly textured warm beige travertine walls, subtle brushed champagne-gold brass details and elegant pendant lighting, deep charcoal oak slatted wall and understated charcoal signage area that contains no writing, warm walnut accents, a small olive tree, impeccably designed lounge chairs. Soft late afternoon daylight, gentle warm practical lights, luminous but slightly cinematic, meticulously detailed and credible commercial interiors photography, premium European design magazine, naturally beautiful materials, discreet luxury, exceptional art direction. Wide 3:2 composition, no human subjects, no surgical equipment, no teeth, no text of any kind, no logo, no watermark, no frame. Palette charcoal, champagne gold, warm limestone and espresso walnut. Avoid clinical cold white, mint green, cheap gold, overbright lighting.

## Laptop opening

The image generation tool created three independent assets for the redesign. The wordmark, power icon, boot indicator, reflection and text are rendered by the page. The sharing image is a screenshot of the rendered opening from `scripts/social.mjs`.

- `fjord.png` shows a Nordic volcanic lake at night with dark mountain ridges, gold backlighting, low mist, distant stars and thin gold reflections.
- `laptop.png` is a front-facing open space-black laptop with a blank glossy display, subtle gold rim light, foreshortened keyboard and transparent background.
- `aurora.png` shows luminous strands of golden aurora over black Icelandic peaks with open space for text on the left.

Originals are in `assets/originals/`. Run `node scripts/scene-assets.mjs` to encode the WebP files including the 960px mobile landscape.
