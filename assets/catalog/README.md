# Illustrative catalog images

These four unbranded product images were generated with the built-in image-generation tool for the user-requested clean, bright marketplace preview on 2026-10-31. They are synthetic illustrations of everyday goods, not seller photographs or evidence of stock. Home labels the examples and imagery accordingly. Replace them with actual seller-owned product media when live listings are implemented.

| Asset        | Subject                          | Usage                |
| ------------ | -------------------------------- | -------------------- |
| `rice.jpg`   | Open sack of white rice          | White rice sample    |
| `bread.jpg`  | Pandesal on a white plate        | Pandesal sample      |
| `coffee.jpg` | Unbranded pouch and coffee beans | Ground coffee sample |
| `eggs.jpg`   | Brown eggs in a carton           | Brown eggs sample    |

Original 1254×1254 PNGs remain beside their JPEG delivery derivatives. The application references only JPEGs. The derivatives retain dimensions and composition, encoded at quality 85 using Windows System.Drawing's JPEG encoder. Combined delivery size is approximately 710 KB including provenance, versus 8.52 MB for the source PNGs. No crop, retouching or external asset was used. Source and derivative files embed the exact generation prompt; JPEG compression is the only derivative operation.

Read any exact prompt with:

```powershell
.agents/skills/impeccable/scripts/impeccable.cmd embed-prompt assets/catalog/rice.png --read
```

The prompt set specifies an unbranded, centered photorealistic catalog subject, three-quarter view, soft daylight, realistic texture, pale neutral gray `#F3F5F4` studio background, natural contact shadow and square composition, with no text, logo, border or watermark. Subjects are the four listed above. Prompts explicitly describe fictional sample imagery, not a real commercial product.
