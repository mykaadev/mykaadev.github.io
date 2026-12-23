"""Makes the portfolio's tour.json from the pages in Engine/Docs/Tour.

  Tour.py                     checks every stop against the source
  Tour.py --staged            checks the stops that the coming commit touches
  Tour.py --reviewed id id    says that the text of these stops is right for their code
  Tour.py --out tour.json     writes the tour; stops whose code has moved away keep their last excerpt

--root is the checkout to read, and --rev reads a commit of it instead of its files.
A stop's comment holds a hash of the code that its text was last read against. The exit code is 2 when a stop is to fix.
"""
import argparse
import hashlib
import html
import json
import os
import re
import subprocess
import sys

FOLDER = 'Engine/Docs/Tour/'
FAMILIES = {'start': 'Engine', 'editor': 'Editor', 'content': 'Content', 'game': 'Gameplay', 'picture': 'Picture'}
LANGUAGES = {'cmake': 'cmake', 'txt': 'cmake', 'sh': 'sh', 'toml': 'toml', 'input': 'toml'}
KEYWORDS = set(
    'if else for while do switch case break continue return const constexpr static struct class enum public private '
    'protected override final void bool float double int auto template typename using namespace new delete true false '
    'nullptr this default uint32 uint64 int32 int64 uint8 int8 operator sizeof inline virtual function endfunction '
    'foreach endforeach endif set include in do then fi uint float2 float3 float4'.split())
TOKEN = re.compile(
    r'(?P<s>"(?:\\.|[^"\\\n])*")|(?P<c>//.*|/\*.*?\*/)|(?P<m>#\s*(?:define|include|if|endif|else)\b)'
    r'|(?P<n>\b\d[\w.]*\b)|(?P<w>[A-Za-z_]\w*)')


# Names that do not belong in the tour: other engines, and the projects that only test this one
BANNED = re.compile(r'\b\w*(unreal|unity3d|godot|outpost|moon ?miner|sandbox|rover)\w*', re.IGNORECASE)


class Missing(Exception):
    """The source no longer has what a stop points at"""


def excerpt(source, file, start, end):
    """Returns the excerpt's path, first line number and lines"""
    path = file
    text = source.read(path)
    if text is None:
        raise Missing(f'there is no file {path}')
    lines = text.split('\n')
    first = next((n for n, l in enumerate(lines) if start in l), None)
    if first is None:
        raise Missing(f'{path} has no line with "{start}"')
    if isinstance(end, int):
        last = first + end - 1
    elif end:
        last = next((n for n in range(first, len(lines)) if end in lines[n]), None)
    else:
        last = next((n for n in range(first, len(lines)) if lines[n] in ('}', '};', '});', ')')), None)
    if last is None:
        raise Missing(f'{path} has no "{end or "closing brace"}" after "{start}"')
    taken = lines[first:last + 1]
    while taken and not taken[-1].strip():
        taken.pop()
    indent = min(len(l) - len(l.lstrip()) for l in taken if l.strip())
    return path, first + 1, [l[indent:] for l in taken]


def colored(line, language):
    """Returns the line as HTML, its tokens in <i> tags of their kind"""
    if language != 'cpp' and re.match(r'\s*#', line):
        return f'<i class="c">{html.escape(line)}</i>'
    out, at = [], 0
    for token in TOKEN.finditer(line):
        out.append(html.escape(line[at:token.start()]))
        text, at, kind = html.escape(token.group()), token.end(), token.lastgroup
        if kind == 'w':
            word = token.group()
            kind = 'k' if word in KEYWORDS else 't' if re.match(r'[FMTSEUIC][A-Z][a-z]\w*$', word) else None
        out.append(f'<i class="{kind}">{text}</i>' if kind else text)
    out.append(html.escape(line[at:]))
    return ''.join(out)


class Source:
    """Reads files of a checkout, or of one of its commits; the revision '' is what the coming commit holds"""

    def __init__(self, root, revision=None):
        self.root, self.revision, self.kept = root, revision, {}

    def git(self, *arguments):
        return subprocess.run(['git', '-C', self.root, *arguments], capture_output=True, text=True)

    def read(self, path):
        if path not in self.kept:
            text = None
            if self.revision is not None:
                shown = self.git('show', f'{self.revision}:{path}')
                text = shown.stdout if shown.returncode == 0 else None
            elif os.path.isfile(os.path.join(self.root, path)):
                with open(os.path.join(self.root, path), encoding='utf-8') as opened:
                    text = opened.read()
            self.kept[path] = text
        return self.kept[path]

    def pages(self):
        if self.revision is None:
            names = os.listdir(os.path.join(self.root, FOLDER))
        elif self.revision:
            names = self.git('ls-tree', '--name-only', f'{self.revision}:{FOLDER[:-1]}').stdout.splitlines()
        else:
            names = [os.path.basename(f) for f in self.git('ls-files', FOLDER).stdout.splitlines()]
        return sorted(n for n in names if re.match(r'\d\d-.*\.md$', n))


def on_the_site(text, by_page):
    """Returns text with its links to other pages of the documentation as addresses of the site"""
    def address(link):
        folder, page, anchor = link.groups()
        if not folder:
            return f'](#{by_page[page]})' if page in by_page else link.group()
        slug = re.sub(r'^\d+-', '', page[:-len('.md')])
        for between in (r'([a-z0-9])([A-Z][a-z])', r'([a-z])([A-Z])', r'([A-Z])([A-Z][a-z])'):
            slug = re.sub(between, r'\1-\2', slug)
        return f'](/moon/{folder.lower()}/{slug.lower()}/{anchor or ""})'
    return re.sub(r'\]\((?:\.\./(Guides|Technical)/)?([\w-]+\.md)(#[\w-]+)?\)', address, text)


def read_pages(source):
    """Returns the stops by id, the routes, and the map's rows"""
    stops, routes, by_page = {}, [], {}
    for page in source.pages():
        head, *sections = re.split(r'^## ', source.read(FOLDER + page), flags=re.MULTILINE)
        title, comment, subtitle, summary = [b.strip() for b in head.strip().split('\n\n')]
        route = json.loads(comment[len('<!-- route '):-len(' -->')])
        by_page[page] = route['id']
        path = []
        for section in sections:
            found = re.match(r'(.*)\n\s*<!-- stop (\{.*\}) -->', section)
            if not found:
                sys.exit(f'{page}: "{section.splitlines()[0]}" has no stop comment under it')
            stop = json.loads(found.group(2))
            path.append(stop['id'])
            if 'file' in stop:
                blocks = [b.strip() for b in section[found.end():].strip().split('\n\n')]
                text = '\n\n'.join(' '.join(b.split()) for b in blocks if not b.startswith('[`'))
                stops[stop['id']] = dict(stop, title=found.group(1).strip(), text=text, page=page)
        routes.append(dict(id=route['id'], t=title[2:], f=route['family'], s=subtitle.strip('*'),
            x=' '.join(summary.split()), p=path))
    for part in [*stops.values(), *routes]:
        key = 'text' if 'text' in part else 'x'
        part[key] = on_the_site(part[key], by_page)
    trunk = []
    for row in re.findall(r'^\| (.+?) \| (.+?) \| (\[.+) \|$', source.read(FOLDER + 'README.md'), re.MULTILINE):
        trunk.append([row[0], row[1], [by_page[p] for p in re.findall(r'\]\(([^)]+)\)', row[2]) if p in by_page]])
    return stops, routes, trunk


def build(source, previous):
    """Returns the tour, and the problems as pairs of a source file, or None, and what is wrong"""
    written, routes, trunk = read_pages(source)
    stops, problems = {}, []
    for key, stop in written.items():
        old = previous.get('stops', {}).get(key)
        data, file, here = dict(t=stop['title'], x=stop['text']), stop['file'], []
        try:
            path, number, lines = excerpt(source, file, stop['from'], stop['to'])
            for text in stop['mark']:
                if not any(text in l for l in lines):
                    here.append(f'the excerpt no longer has "{text}", which is highlighted')
            language = LANGUAGES.get(path.split('.')[-1], 'cpp')
            data['f'], data['n'] = path, number
            data['c'] = ''.join(
                f'<span class="l{" h" if any(h in l for h in stop["mark"]) else ""}"><b>{number + i}</b>'
                f'{colored(l, language)}\n</span>' for i, l in enumerate(lines))
        except Missing as missing:
            here.append(str(missing))
            if old and 'c' in old:
                data.update({k: old[k] for k in ('f', 'n', 'c')})
        if 'c' in data:
            if not here and stop['checked'] != fingerprint(data['c']):
                here.append(f'the code changed ({data["f"]}:{data["n"]}); is its text still right? "{stop["text"]}"')
            stops[key] = data
            words = ' '.join([stop['title'], stop['text'], plain(data['c'])])
            here += [f'says "{word}", which does not belong in the tour' for word in {m.group() for m in BANNED.finditer(words)}]
        problems += [(file, f'{key} ({stop["page"]}): {problem}') for problem in here]
    for route in routes:
        problems += [(None, f'{route["t"]}: no page explains the stop {k}') for k in route['p'] if k not in written]
        route['p'] = [k for k in route['p'] if k in stops]
    return dict(stops=stops, routes=routes, trunk=trunk, fam=FAMILIES), problems, written


def plain(code):
    """Returns an excerpt's bare code, without the line numbers"""
    return re.sub(r'<b>\d+</b>|<[^>]+>', '', code)


def fingerprint(code):
    """Returns a short hash of an excerpt's code, which moving it up or down its file does not change"""
    return hashlib.sha1(plain(code).encode()).hexdigest()[:12]


def mark_reviewed(root, tour, written, keys):
    """Stores that the text of the stops keys is right for their code"""
    unknown = [k for k in keys if k not in tour['stops']]
    if unknown:
        sys.exit(f'There is no stop {", ".join(unknown)}.')
    for key in keys:
        path = os.path.join(root, FOLDER, written[key]['page'])
        with open(path, encoding='utf-8') as opened:
            text = opened.read()
        text = re.sub(r'(<!-- stop \{"id": "%s", "file".*"checked": ")\w*' % re.escape(key),
            lambda m: m.group(1) + fingerprint(tour['stops'][key]['c']), text)
        with open(path, 'w', encoding='utf-8') as out:
            out.write(text)
    print(f'Marked {len(keys)} stops as reviewed.')


def main():
    arguments = argparse.ArgumentParser()
    arguments.add_argument('--root', default=os.path.normpath(os.path.join(os.path.dirname(os.path.realpath(__file__)), '../../../..')))
    arguments.add_argument('--rev')
    arguments.add_argument('--staged', action='store_true')
    arguments.add_argument('--reviewed', nargs='+', metavar='id')
    arguments.add_argument('--out')
    arguments = arguments.parse_args()
    previous = {}
    if arguments.out and os.path.exists(arguments.out):
        with open(arguments.out, encoding='utf-8') as opened:
            previous = json.load(opened)
    source = Source(arguments.root, '' if arguments.staged else arguments.rev)
    tour, problems, written = build(source, previous)
    if arguments.reviewed:
        mark_reviewed(arguments.root, tour, written, arguments.reviewed)
        return
    if arguments.staged:
        files = set(source.git('diff', '--cached', '--name-only', '--no-renames').stdout.splitlines())
        if not any(f.startswith(FOLDER) for f in files):
            problems = [(file, text) for file, text in problems if file in files]
    if arguments.out:
        # The date is of the last change to the tour, so writing it again changes nothing
        if {k: v for k, v in previous.items() if k != 'date'} == json.loads(json.dumps(tour)):
            tour['date'] = previous.get('date', '')
        else:
            tour['date'] = source.git('log', '-1', '--format=%cs', arguments.rev or 'HEAD').stdout.strip()
        with open(arguments.out, 'w', encoding='utf-8') as out:
            json.dump(tour, out, ensure_ascii=False, separators=(',', ':'))
    for _, text in problems:
        print(f'- {text}')
    print(f'{len(tour["stops"])} stops, {len(tour["routes"])} routes, {len(problems)} to fix.')
    sys.exit(2 if problems else 0)


if __name__ == '__main__':
    main()
