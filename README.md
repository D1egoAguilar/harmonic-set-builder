# Harmonic Set Builder

A web page that reads your songs, finds their BPM and key, and puts them in an order that mixes well. It exports a playlist for rekordbox.

**[Open the live demo](https://d1egoaguilar.github.io/harmonic-set-builder/)**

![Set order with example songs](docs/screenshot.png)

It is a single HTML file with no dependencies. The music is analyzed in your browser and never uploaded. The interface is in Spanish.

## About this project

I DJ as a hobby and wanted a quick way to order a folder of songs by BPM and key. I defined the idea and what it had to do. The code was written with AI tools.

## Try it

Open the [live demo](https://d1egoaguilar.github.io/harmonic-set-builder/) in Chrome or Edge, or download `index.html`. It starts with example songs. Click **Elegir carpeta** to use your own.

## What it does

1. **Reads the tags** of MP3, WAV, AIFF, FLAC and M4A files. If BPM or key is missing, it calculates them from the audio.
2. **Orders the set** so the BPM goes up and each key mixes with the next one, following the Camelot wheel.
3. **Shows the path** of the set on the wheel and marks the transitions that clash.
4. **Lets you adjust** the result: move songs, correct BPM or key, listen and undo.
5. **Exports an M3U8 playlist** to import into rekordbox.

## How it works

- **BPM:** measures energy changes in 24 frequency bands and looks for the beat that repeats best (autocorrelation), then refines it.
- **Key:** adds up how strong each of the 12 notes is and compares the result with major and minor key profiles.
- **Order:** gives each transition a cost for key clashes and BPM drops, then looks for the cheapest order with a greedy start and simulated annealing.

The audio analysis runs in a Web Worker so the page stays responsive.

## Limits

- The calculated BPM and key are estimates. BPM can come out at half or double, so there are buttons to fix it.
- The tests use invented songs with a clear beat and simple chords. I have not measured the accuracy on a real music library.
- The order is a good one, not always the best possible one.
- The browser cannot see full file paths, so you paste the folder path before exporting.
- The font loads from Google Fonts. Without internet, the page uses the system font.

## Tests

You need Node.js 22 or newer.

```bash
node --test
```
