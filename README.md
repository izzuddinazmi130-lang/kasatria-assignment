# People data in 3D

Google sign-in, then 200 records from a private Google Sheet shown with Three.js CSS3D
in four layouts: Table (20x10), Sphere, Double Helix and Grid (5x4x10).
Adapted from the three.js `css3d_periodictable` example.

| File | Job |
|------|-----|
| `js/config.js` | Client ID and Sheet ID |
| `js/google.js` | Sign-in and Sheets API |
| `js/data.js` | Rows to objects, net worth colour bands |
| `js/layouts.js` | Layout maths |
| `js/scene.js` | Tiles, camera, animation |
| `js/main.js` | Page flow |

Run locally: `npm start`, then open http://localhost:8000. Test: `npm test` (Node 18+).
