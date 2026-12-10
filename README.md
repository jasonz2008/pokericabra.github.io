# Jason Zhong — Games & creative tools

Public portfolio at [pokericabra.com](https://pokericabra.com/).

- The homepage opens with seven selectable game projects. BackPack Pokeris shows its default main-page screenshot and In development status; the other six projects include gameplay videos. Its content source is the `portfolio-data` JSON in `index.html`.
- Fore of the Dead opens by default. The project order is Fore of the Dead, Indie Game Dev Clicker Inc., MOBA Auto Battler, Pokericabra, Pokericabra Trainee, BackPack Pokeris, then One More Game.
- Pokericabra links to its [Steam listing](https://store.steampowered.com/app/4027440/Pokericabra/); Pokericabra Trainee links to [Google Play](https://play.google.com/store/apps/details?id=com.pokericabra.trainee). Development projects expose their media without inventing store destinations.
- Drawply follows the game showcase with a working annotation demo. Its independent site, installation guide and downloads remain under `/drawply/`.
- `/resume.html` provides the professional résumé and `/assets/Jason-Zhong-Resume.pdf` provides the public PDF. Keep private contact details and source personal documents out of public assets.

## Publishing

`.github/workflows/market-pages.yml` deploys on pushes to `main` and manual dispatch. It publishes the named root files, `assets/`, `drawply/`, `zh/`, and Dotleaf. `tools/stage_web_games.py` stages the original browser demos from their compact packs, shares a compressed runtime across compatible Godot exports, and redirects previous `/play/demos/` links. One More Game uses its original web implementation with externalized art. Keep private material outside the published directories.

Game policies, data deletion, `app-ads.txt`, and `CNAME` remain in place. The market-data updater remains removed. Drawply source and licensing: [jasonz2008/drawply](https://github.com/jasonz2008/drawply).

To regenerate the Clicker demo, apply [its browser performance patch](tools/web-player/indie-clicker-performance.patch) to the original web-demo source before exporting the game pack. The browser version caches the fixed-camera garage view and refreshes it when the room or window changes. Keyboard feedback and collectible rewards use the live interface.

The root design system lives in `DESIGN.md`; route-specific notes live in `docs/design/`. Media provenance and publishing boundaries are in `ASSETS.md`.
