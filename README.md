# Constant Dance

Website of the Constant Dance association, active mainly in Satigny and open to activities in the Geneva area.

Plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser to preview it.

| File | Contents |
| --- | --- |
| `index.html` | Page text and structure |
| `styles.css` | Appearance |
| `app.js` | Animations, sound and section panels |

## Languages

English is the default. Each text in `index.html` carries its French version beside it, so edit both together:

```html
<h3 data-fr="Horaires à venir">Schedule coming soon</h3>
```

- Put `data-fr` on an element that contains only text; it replaces everything inside. For a link or bold word within a sentence, wrap each text piece in its own `<span data-fr="…">`.
- Attributes use `data-fr-title`, `data-fr-aria-label` and `data-fr-content`.
- Section titles and the unicorn's phrases are in `app.js`.
- To share a link that opens in French, add `?lang=fr` to the address.

Open items are listed in [TODO.md](TODO.md).
