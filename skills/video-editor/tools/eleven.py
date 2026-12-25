"""ElevenLabs voice-over and sound effects for films. Key: user env var ELEVENLABS_API_KEY (never in code or chat).
usage:
  python eleven.py tts  "<text>" <out.mp3> [--voice <voice_id>] [--model eleven_multilingual_v2] [--prev "<line before>"] [--next "<line after>"] [--stability 0.35] [--style 0.2]
  python eleven.py sfx  "<description>" <out.mp3> [--seconds 2.5]
Free tier: ~10k credits/month, NO commercial use, attribution required. Fine for internal tests; ask before anything is published.
RULE: never call this ad hoc. First write an ElevenLabs plan in the worksheet:
  every line/effect, its characters or seconds, the model, the estimated credits, the takes allowed, and the total vs credits left.
  Get the copy and timing final first (script validated, beats timed); generate once per line, not per experiment.
Costs (approx.): eleven_multilingual_v2 = 1 credit/char; eleven_flash_v2_5 / turbo = 0.5 credit/char (use it for drafts);
  sound effects ≈ 40 credits/second when --seconds is set. Prefer the free local SFX library (public/sfx) first.
Key scopes: Text to Speech and Sound Effects are enough; without User: read the balance shows only on the website.
Never overwrites: <out> must not exist (version names v01, v02 ...)."""
import json, os, sys, urllib.request, urllib.error

API = 'https://api.elevenlabs.io/v1'
VOICE = 'EXAVITQu4vr4xnSDxMaL'  # "Sarah", premade female


def key():
    k = os.environ.get('ELEVENLABS_API_KEY')
    if not k and os.name == 'nt':  # set with setx/SetEnvironmentVariable: not yet in this process's env
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, 'Environment') as r:
            k = winreg.QueryValueEx(r, 'ELEVENLABS_API_KEY')[0]
    if not k:
        sys.exit('ELEVENLABS_API_KEY is not set')
    return k


def post(path, body, out):
    req = urllib.request.Request(API + path, json.dumps(body).encode(), {'xi-api-key': key(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req) as r, open(out, 'wb') as f:
            f.write(r.read())
    except urllib.error.HTTPError as e:
        sys.exit(f'HTTP {e.code}: {e.read().decode(errors="replace")[:400]}')
    print('wrote', out, os.path.getsize(out), 'bytes')


def arg(name, default):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


if __name__ == '__main__':
    if len(sys.argv) < 4 or sys.argv[1] not in ('tts', 'sfx'):
        sys.exit(__doc__)
    mode, text, out = sys.argv[1:4]
    if os.path.exists(out):
        sys.exit(f'refusing to overwrite {out}: use a new version name')
    if mode == 'tts':
        post(f'/text-to-speech/{arg("--voice", VOICE)}?output_format=mp3_44100_128',
             {'text': text, 'model_id': arg('--model', 'eleven_multilingual_v2'),
              # request stitching: the lines around this one shape its tone, so a script reads as one walk-through
              **({'previous_text': arg('--prev', '')} if '--prev' in sys.argv else {}),
              **({'next_text': arg('--next', '')} if '--next' in sys.argv else {}),
              'voice_settings': {'stability': float(arg('--stability', 0.5)), 'similarity_boost': 0.75, 'style': float(arg('--style', 0)), 'use_speaker_boost': True}}, out)
    else:
        post('/sound-generation?output_format=mp3_44100_128',
             {'text': text, 'duration_seconds': float(arg('--seconds', 2.5)), 'prompt_influence': 0.5}, out)
