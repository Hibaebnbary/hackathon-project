// רץ אוטומטית לפני npm run dev.
// בודק שגרסת Node חדשה מספיק למודול ה-SQLite המובנה (node:sqlite).
var parts = process.versions.node.split('.').map(Number);
var ok = parts[0] > 22 || (parts[0] === 22 && parts[1] >= 13);

if (!ok) {
  console.error('\n✗ Node ' + process.versions.node + ' is too old for this project.');
  console.error('  Please install Node 22.13 or newer (LTS) from https://nodejs.org\n');
  process.exit(1);
}
