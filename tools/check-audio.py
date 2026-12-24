# Lists clips whose length does not fit their text: python3 tools/check-audio.py <dark|sunny>
import json, sys, subprocess, concurrent.futures as cf
world = sys.argv[1]
m = json.load(open('audio/manifest.json'))[world]
def dur(k):
    return k, float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'audio/%s/%s' % (world, m[k])], capture_output=True, text=True).stdout or 0)
d = dict(cf.ThreadPoolExecutor(8).map(dur, m))
bad = [(k, round(v, 2)) for k, v in d.items() if v < 0.22 + 0.028 * len(k) or v > 1.5 + 0.11 * len(k)]
print(len(d), 'clips,', len(bad), 'to check')
print(' | '.join('%s %s' % b for b in sorted(bad)))
