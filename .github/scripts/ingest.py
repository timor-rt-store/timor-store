import glob, hashlib, json, os, subprocess, time, urllib.parse, urllib.request

REPO = os.environ['GITHUB_REPOSITORY']
TOKEN = os.environ['GH_TOKEN']
API = 'https://api.github.com'


def api(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method, headers={
        'Authorization': 'Bearer ' + TOKEN, 'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json', 'User-Agent': 'ingest'})
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return r.status, json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e:
        return e.code, e.read()[:300]


def upload_asset(release_id, name, path):
    size = os.path.getsize(path)
    url = ('https://uploads.github.com/repos/%s/releases/%d/assets?name=%s'
           % (REPO, release_id, urllib.parse.quote(name)))
    with open(path, 'rb') as fh:
        req = urllib.request.Request(url, data=fh, method='POST', headers={
            'Authorization': 'Bearer ' + TOKEN,
            'Content-Type': 'application/octet-stream',
            'Content-Length': str(size), 'User-Agent': 'ingest'})
        with urllib.request.urlopen(req, timeout=3600) as r:
            return json.loads(r.read() or b'{}')


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


changed = False
for jf in sorted(glob.glob('inbox/*/job.json')):
    job = json.load(open(jf))
    d = os.path.dirname(jf)
    parts = sorted(glob.glob(d + '/p*'))
    if len(parts) != int(job['parts']):
        print('incomplete job, skipping:', d, len(parts), job['parts'])
        continue
    out = '/tmp/' + job['asset']
    with open(out, 'wb') as f:
        for p in parts:
            with open(p, 'rb') as pf:
                f.write(pf.read())
    size = os.path.getsize(out)
    if size != int(job['size']):
        print('size mismatch, skipping:', d, size, job['size'])
        os.remove(out)
        continue
    if job.get('sha256') and sha256(out) != job['sha256']:
        print('sha mismatch, skipping:', d)
        os.remove(out)
        continue
    st, rel = api('GET', '/repos/%s/releases/tags/%s' % (REPO, job['tag']))
    if st != 200:
        print('no release', job['tag'], st)
        os.remove(out)
        continue
    for a in rel.get('assets', []):
        if a['name'] == job['asset']:
            api('DELETE', '/repos/%s/releases/assets/%d' % (REPO, a['id']))
    up = upload_asset(rel['id'], job['asset'], out)
    print('uploaded', up.get('browser_download_url'), up.get('size'))
    os.remove(out)
    subprocess.run(['git', 'rm', '-r', '--quiet', d], check=True)
    changed = True

# clean up abandoned job folders older than 2 hours
now = time.time()
for jf in glob.glob('inbox/*'):
    base = os.path.basename(jf)
    try:
        started = int(base.split('-')[0])
    except Exception:
        continue
    if not os.path.isdir(jf) or now - started < 7200:
        continue
    if os.path.exists(os.path.join(jf, 'job.json')):
        continue
    subprocess.run(['git', 'rm', '-r', '--quiet', jf], check=False)
    print('removed stale job', jf)
    changed = True

if changed:
    subprocess.run(['git', 'config', 'user.name', 'timor-store-bot'], check=True)
    subprocess.run(['git', 'config', 'user.email', 'rtamime93@gmail.com'], check=True)
    subprocess.run(['git', 'commit', '-m', 'Ingest uploaded files into release assets'], check=True)
    subprocess.run(['git', 'push'], check=True)
