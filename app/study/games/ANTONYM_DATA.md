# Antonym game data

`antonym-pairs.json` contains curated Korean antonym pairs used by the vocabulary game, with Vietnamese glosses.

The list is a cleaned learner set (dictionary form, duplicates removed, non-antonym rows such as 손/다리 skipped). Pair count follows the JSON length shown in the game hub.

Regenerate the older National Institute of Korean Language export with:

```sh
node scripts/build-antonym-data.mjs /path/to/kr-dict-json/out/by-initial
```
