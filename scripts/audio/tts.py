"""Voiceover with word timings (free Microsoft Edge neural voices).
usage: python3 tts.py script.txt out_dir [voice] [rate]
  -> out_dir/vo_raw.mp3 + out_dir/words_raw.json  [{t,d,w}]
Then:  python3 tighten_vo.py script.txt vo_raw.mp3 words_raw.json vo_t.mp3 words_t.json   (removes dead air)
       python3 pad_vo.py vo_t.mp3 words_t.json vo.mp3 words.json 'war:0:0.35,birds:0:0.45' (adds dramatic beats)
Voices: en-US-ChristopherNeural (default, storyteller), en-US-GuyNeural (warm), en-US-AndrewNeural (young),
        en-GB-RyanNeural (British doc), en-US-AriaNeural / en-US-JennyNeural (female). Rate '+6%' for Shorts energy."""
import asyncio, json, sys, os, edge_tts
try:  # some proxies break aiohttp BasicAuth; harmless elsewhere
    import aiohttp.helpers as H
    H.BasicAuth.__new__ = lambda cls, login, password="", encoding="latin1": tuple.__new__(cls, (login, password, encoding))
except Exception: pass
script, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else 'en-US-ChristopherNeural'; rate = sys.argv[4] if len(sys.argv) > 4 else '+6%'
os.makedirs(out, exist_ok=True)
async def main():
    c = edge_tts.Communicate(open(script).read(), voice, rate=rate, boundary='WordBoundary'); words = []
    with open(f'{out}/vo_raw.mp3', 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary': words.append({'t': ch['offset'] / 1e7, 'd': ch['duration'] / 1e7, 'w': ch['text']})
    json.dump(words, open(f'{out}/words_raw.json', 'w')); print(len(words), 'words')
asyncio.run(main())
