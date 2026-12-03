# Mindware proposal download page

Static page the customer opens from the **proposal link** in the contact card that the stand QR code saves.
The whole quotation travels in the link's `#q=` fragment (deflate + base64url), which browsers never send to the server,
so the page stores nothing. The PDF is built on the customer's phone with the same `quote_pdf.js` the stand app uses.

## Publish (GitHub Pages)
1. Create a **public** repo `EhabECO/mindware-quote`.
2. Copy the contents of this folder to the repo root and push to `main`.
3. Settings → Pages → Deploy from branch → `main` / root.
4. The page is then at `https://ehabeco.github.io/mindware-quote/`, which is `CFG.quoteBase` in `app/index.html`
   (it can also be overridden in the `config/contact` db document with a `quoteBase` field).

Keep `quote_pdf.js` identical in `app/` and here.
