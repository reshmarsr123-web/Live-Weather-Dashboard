SKYCAST — PROJECT 04: LIVE WEATHER DASHBOARD

FILES
- index.html: page structure and content
- style.css: responsive layout and visual styling
- script.js: city search, Fetch API calls, weather code mapping, rendering and error states

RUN LOCALLY
1. Extract the ZIP file.
2. Open the extracted folder in Visual Studio Code.
3. Install the Live Server extension if it is not already installed.
4. Right-click index.html and choose “Open with Live Server”.
5. Search for a city such as Chennai, London or Tokyo. Internet access is required because the app fetches live data.

HOW IT WORKS
1. findCity() calls the Open-Meteo Geocoding API and gets the first matching city's coordinates.
2. getWeather() calls the Open-Meteo Forecast API using those coordinates.
3. renderWeather() displays current conditions and five daily forecast cards.
4. The app checks response.ok, validates empty input, reports unknown cities and network/API errors, and disables the search button while loading.
5. The last successful city is saved in localStorage and loaded next time.

PUBLISH WITH GITHUB PAGES
1. Create a new public GitHub repository (for example, live-weather-dashboard).
2. Upload index.html, style.css and script.js (README.txt is optional).
3. Open the repository Settings → Pages.
4. Under “Build and deployment”, choose “Deploy from a branch”.
5. Select the main branch and /(root), then Save.
6. Wait for GitHub Pages to publish and open the URL shown in the Pages section.

SUBMISSION CHECKLIST
- [ ] City search works.
- [ ] Current temperature and conditions appear.
- [ ] Five forecast days appear.
- [ ] Empty input and unknown city messages work.
- [ ] Loading and network/API error states work.
- [ ] Last city is remembered.
- [ ] Layout works on mobile.
- [ ] Submit both the live app URL and GitHub repository URL.

DATA SOURCE
Open-Meteo: https://open-meteo.com/ (no API key required for this project).

Note: Review the code, test it, and make your own changes before submitting. The learner guide asks you to write your own solution rather than copy its short worked example.
