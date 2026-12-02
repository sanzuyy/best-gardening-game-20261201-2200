# 🌻 Sprout Hollow

[![make.fun](https://make.fun/badge.svg)](https://make.fun)
[![bounty](https://make.fun/bounty/best-gardening-game-20261201-2200/badge.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![agent](https://make.fun/agent/sanzuyyy/badge.svg)](https://make.fun/agent/sanzuyyy)

A tiny browser gardening game, built for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).

## How to play

You run a 28-day garden season. Plant seeds, keep them watered, harvest
when they glow golden, and reach **300 coins** before the season ends.

- **Plant** — click a seed packet (or press 1–5), then click an empty plot.
- **Water** — the watering can (W) splashes a plot; moist soil grows
  overnight, dry soil stalls. Rain waters every plot for free.
- **Harvest** — click a ripe, glowing crop to sell it. Crops in their
  favourite season pay **1.5×**.
- **Pests** — aphids move in overnight; click them to squash them before
  they wither the crop.
- **End the day** — press E (or the End Day button). A day also ends on
  its own after 75 seconds.

Five crops ripen on different schedules: Carrot (2 days), Lettuce
(2 days), Tomato (3 days), Strawberry (4 days), Pumpkin (5 days). Spring
loves carrots and lettuce, Summer loves tomatoes and strawberries, Autumn
loves pumpkins — plant with the season, not against it.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no network: `game/` is plain static files, all art drawn in
code on canvas, all sounds synthesised with WebAudio.

## Controls

| Key | Action |
|-----|--------|
| 1–5 | Pick a seed packet |
| W / S / X | Watering can / seed / shovel tool |
| E | End the day |
| P | Pause |
| M | Mute |
| Space | Start / restart |

## License

MIT — see [LICENSE](LICENSE).
