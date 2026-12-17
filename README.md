# sungwon-chae.github.io

Personal homepage of Sungwon Chae, served by GitHub Pages at <https://sungwon-chae.github.io/>.

Plain HTML/CSS/JS, no build step.

- `index.html`: all content (about, news, publications, experience, education)
- `assets/css/main.css`: styles, including the light and dark themes and print styles
- `assets/js/main.js`: theme toggle, mobile menu, active-section highlighting, Abs/Bib panels, BibTeX copy, figure viewer
- `assets/img/profile.jpg`: profile photo; `favicon-32.png` and `apple-touch-icon.png` are generated from it
- `assets/img/pubs/`: one figure per paper, `<name>.jpg` (shown in the viewer) and `<name>-thumb.jpg` (560px, shown in the list), generated from `../papers/<paper>/representative.png`
- `404.html`, `robots.txt`, `sitemap.xml`

## Adding a publication

Copy one `<li class="pub">` block in `index.html` and edit:

- the thumbnail: `data-full`, `data-caption`, and the `<img>` inside `.thumb`
- the badge class: `conf` (conference, blue) or `ws` (workshop, gray)
- the `Abs` and `Bib` panels, and the link buttons
