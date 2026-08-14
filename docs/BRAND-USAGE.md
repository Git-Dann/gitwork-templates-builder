# Brand usage notes

`docs/BRAND.md` is the design system and its hex values are fixed: "Never change
a hex value." These are the pairing rules that follow from those values, worked
out by measuring rather than by eye, so nobody has to rediscover them.

Measured with the WCAG 2.1 relative-luminance formula. AA for normal text is
4.5:1; AA for large text (24px, or 18.66px bold) is 3:1.

| Foreground | Background | Ratio | Verdict |
| --- | --- | --- | --- |
| `--muted` #6B6B6B | `--white` #FFFFFF | 5.33 | Passes |
| `--muted` #6B6B6B | `--paper` #F2EDE4 | 4.57 | Passes, with 0.07 to spare |
| `--muted` #6B6B6B | `--warm` #EAE5DC | **4.25** | **Fails AA for normal text** |
| `--text` #1A1A1E | `--warm` #EAE5DC | 13.83 | Passes |
| `--signal` #6B52FF | `--paper` #F2EDE4 | **4.21** | **Fails AA for normal text** |
| `--white` #FFFFFF | `--signal` #6B52FF | 4.91 | Passes |

## Two rules

**Muted text never goes on warm.** `--warm` is the break-page and secondary
background, and muted body copy on it lands at 4.25. Use `--text` there. Muted
belongs on `--paper` and `--white` only, and even on paper it passes by 0.07, so
never thin it further with an opacity modifier.

**Signal is a fill, not small text on a light ground.** White on signal is 4.91
and correct, which is why the button is a purple fill with white type. Signal
*as* text on paper is 4.21, which is legal at large sizes and not below them. It
works for a headline accent run and fails for a link or a caption. A purple link
on paper has to be large, or it has to be a button.

Neither of these is a fault in the palette. They are the constraints the palette
has, and the axe sweep in CI finds them the moment something forgets. Both were
found that way rather than by eye, which is the point: 4.25 and 4.5 look
identical.
