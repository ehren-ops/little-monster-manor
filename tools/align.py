# Finds where each line starts and ends in a recorded take: python3 tools/align.py <batch.txt> <take.mp3>
# Prints JSON [[start, end], ...]. Needs: pip install pocketsphinx, and ffmpeg.
import sys, re, subprocess, json, array
from pocketsphinx import Decoder

lines = open(sys.argv[1]).read().strip().split('\n')
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[2], '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
d = Decoder(samprate=16000, loglevel='FATAL', beam=1e-80, wbeam=1e-60, pbeam=1e-80)
# how words missing from the dictionary sound
EXTRA = {'dracula': 'D R AE K Y AH L AH', 'shh': 'SH', 'hocus': 'HH OW K AH S', 'pocus': 'P OW K AH S', 'th': 'TH', 'er': 'ER',
         'spooktacular': 'S P UW K T AE K Y AH L ER', 'ess': 'EH S', 'mmm': 'M', 'sss': 'S', 'eff': 'EH F', 'ell': 'EH L',
         'em': 'EH M', 'en': 'EH N', 'ar': 'AA R', 'vee': 'V IY', 'zee': 'Z IY', 'kuh': 'K AH', 'buh': 'B AH', 'duh': 'D AH',
         'guh': 'G AH', 'puh': 'P AH', 'tuh': 'T AH', 'huh': 'HH AH', 'juh': 'JH AH', 'wuh': 'W AH', 'yuh': 'Y AH'}
unknown = set()


def words_of(line):
    found = re.findall(r"[a-z']+", line.lower().replace('-', ' ').replace('\u2019', "'"))
    for w in found:
        if d.lookup_word(w) is None:
            if w not in EXTRA:
                unknown.add(w)
            d.add_word(w, EXTRA.get(w, 'AH'), True)
    return found


def align(part, start, end):
    """[start, end] of every line in part, heard between start and end seconds; None if it cannot be done."""
    words, owner = [], []
    for i, line in enumerate(part):
        for w in words_of(line):
            words.append(w)
            owner.append(i)
    d.set_align_text(' '.join(words))
    d.start_utt()
    d.process_raw(pcm[int(start * 16000) * 2:int(end * 16000) * 2], full_utt=True)
    d.end_utt()
    seg = [s for s in (d.seg() or []) if not s.word.startswith('<') and s.word not in ('(NULL)', '[NOISE]')]
    if len(seg) != len(words):
        return None
    out = [None] * len(part)
    for s, i in zip(seg, owner):
        a, b = start + s.start_frame / 100, start + (s.end_frame + 1) / 100
        out[i] = [a, b] if out[i] is None else [out[i][0], b]
    return out


def halves(part, start, end):
    """A take too long or uneven to line up at once is cut at a pause near its middle and each half done alone."""
    out = align(part, start, end)
    if out:
        return out
    if len(part) < 2:
        sys.exit('could not line up: ' + part[0])
    sizes = [len(l) + 6 for l in part]
    log = subprocess.run(['ffmpeg', '-ss', str(start), '-t', str(end - start), '-i', sys.argv[2], '-af', 'silencedetect=noise=-38dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
    gaps = [(start + float(a), start + float(b)) for a, b in re.findall(r'silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)', log)]
    mid = len(part) // 2
    guess = start + (end - start) * sum(sizes[:mid]) / sum(sizes)
    # try the longest pauses near the guess, moving the line split until both halves line up
    near = sorted(gaps, key=lambda g: abs((g[0] + g[1]) / 2 - guess) - 3 * (g[1] - g[0]))[:6]
    for g in near:
        cut = (g[0] + g[1]) / 2
        for shift in (0, -1, 1, -2, 2, -3, 3, -4, 4):
            m = mid + shift
            if 0 < m < len(part):
                left = align(part[:m], start, cut)
                right = left and align(part[m:], cut, end)
                if right:
                    # a wrong split shows up as lines far shorter or longer than their text
                    both = left + right
                    pace = sum(b - a for a, b in both) / sum(sizes)
                    if all(0.3 * pace * n < b - a < 2.8 * pace * n + 0.8 for (a, b), n in zip(both, sizes)):
                        return both
    return halves(part[:mid], start, guess) + halves(part[mid:], guess, end)


times = halves(lines, 0, len(pcm) / 32000)
if unknown:
    print('guessed sounds for:', ' '.join(sorted(unknown)), file=sys.stderr)

# Move each boundary to the quietest instant nearby, and stretch a line over its own trailing sound.
samples = array.array('h', pcm)
def loud(t):
    part = samples[int(t * 16000):int((t + 0.02) * 16000)]
    return sum(abs(x) for x in part) / max(1, len(part))
for i in range(len(times) - 1):
    end, start = times[i][1], times[i + 1][0]
    lo, hi = max(end - 0.08, times[i][0] + 0.15), min(start + 0.08, times[i + 1][1] - 0.15)
    if hi < lo:
        times[i][1] = times[i + 1][0] = (end + start) / 2
        continue
    spots = [lo + k * 0.01 for k in range(int((hi - lo) / 0.01) + 1)]
    quiet = [t for t in spots if loud(t) < 260]
    if quiet and quiet[-1] - quiet[0] > 0.1:
        times[i][1], times[i + 1][0] = quiet[0] + 0.04, quiet[-1] - 0.02
    else:
        cut = min(spots, key=loud)
        times[i][1] = times[i + 1][0] = cut
print(json.dumps(times))
