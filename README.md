# File: README.md
STEPS Next-gen (static GitHub Pages)

Files
- index.html
- steps_ng_styles.css
- steps_ng_app.js
- steps_ng_content.json
- steps_ng_data_epi.json
- steps_ng_data_cost.json

Local test
1) In a terminal: cd into the folder
2) python3 -m http.server 8000
3) Open http://localhost:8000

Deploy on GitHub Pages
1) Create repo: steps-nextgen
2) Upload all files to repository root
3) Settings -> Pages -> Deploy from branch -> main -> /(root)
4) Open the Pages URL

Keeping your original text verbatim
Put your original wording inside steps_ng_content.json under sections.*.html and tooltips.*.
The app renders those fields directly into the tabs.
