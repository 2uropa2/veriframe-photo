# Veriframe Photo

[English](https://2uropa2.github.io/veriframe-photo/) · [한국어](https://2uropa2.github.io/veriframe-photo/ko/) · [Google Play](https://play.google.com/store/apps/details?id=com.veriframe.photo)

This repository contains the public website for Veriframe Photo on Android. GitHub Pages serves the root of the main branch. Both languages use the same CSS, viewer and sample files. No build step is needed.

## Photo comparison

The slider shows the original JPEG on the left and an actual Veriframe Photo output on the right. The samples were generated for the app and processed through its Windows JPEG encoder with a 200 KB target. All originals are 1672 × 941. The size and resolution of the output depend on the input and device.

| Sample | Original bytes | Output bytes | Output resolution | Sampled SSIM |
| --- | ---: | ---: | ---: | ---: |
| Selfie | 415294 | 192251 | 1011 × 569 | 98.07% |
| Kitten | 274401 | 183704 | 1325 × 746 | 99.22% |
| Family | 511947 | 175246 | 1020 × 574 | 97.54% |
| Fjord | 546415 | 197222 | 774 × 436 | 97.50% |

Each image pair stays in the browser. Use the divider with a mouse, touch or arrow keys. When zoomed, drag either photo or use Shift and the arrow keys to pan both images together.

## Credits

Manrope and the Korean web subset derived from Pretendard are bundled under the SIL Open Font License. See [Manrope](fonts/manrope-license.txt) and [Pretendard](fonts/pretendard-license.txt). Google Play is a trademark of Google LLC.
