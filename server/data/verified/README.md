# Verified Campus Survey Data Directory

Place physically surveyed, verified MNNIT Allahabad (or other campus) datasets here:

- `places.json`
- `pathways.json`

Then validate and import them into MongoDB without demo flags using:

```bash
npm run import:campus -- --places ./data/verified/places.json --pathways ./data/verified/pathways.json
npm run validate:graph
```

Do **not** place synthetic or unverified coordinates in this directory. Demo coordinates belong exclusively in `server/data/demo/`.
