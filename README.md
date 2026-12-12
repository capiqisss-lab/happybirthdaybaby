# Stitch Birthday

Extract the ZIP, then open the entire Stitch-Birthday folder in VS Code. The included index.html runs offline. Double-click it to preview, or use Live Server.

## Add your photos and letter in VS Code

1. Copy up to 120 JPG, JPEG, PNG or WebP pictures into photos/. Numbers in filenames determine the order, so use 01.jpg, 02.jpg and so on. Convert HEIC photos first. The build embeds originals, including metadata. Use resized copies with location data removed for smaller, more private gifts.
2. Open content.js. Set the names, type your letter between the backticks, and match captions to filenames. Keep dates in YYYY-MM-DD format. Leave optional fields blank to preview sample content. In backtick strings, escape a literal backtick with a backslash.
3. With Node.js installed, open Terminal > New Terminal in VS Code. From this folder run `node build.js`. No npm install required.
4. Refresh index.html in a browser. Repeat step 3 after source or photo changes. The build replaces index.html. Edit the source files, not the generated page.
5. Click Studio to adjust the photos, music or voice recording. Save an editable draft before closing the browser. Download gift creates Happy-Birthday.html with the editor hidden. Send only that file.

## Browser-only option

Open index.html, click Studio, upload pictures and enter the letter. Studio changes live in the browser and exported files. They do not change content.js or the photos folder. Reopen a downloaded draft to continue those edits.

## Source guide

- content.js holds personal text and captions.
- src/template.html holds the header, navigation and Studio form.
- src/styles.css controls layout, animations and colours.
- src/story.js holds the chapters and interactions.
- src/scene.js draws the animated gift, Stitch, envelope and cake.
- src/studio.js handles photo imports and export.
- assets/ contains the supplied character image and sample images.
- vendor/ contains Three.js and its license.

Keep the project private. Everyone with the exported file can access its embedded content. Test the gift in a browser before sharing. The candle button works without microphone access.
