"""Arma index.html (un solo archivo) a partir de src/ y fonts/. Uso: python3 build.py"""
import base64
s = ''.join(open(f'src/{f}.js', encoding='utf-8').read() + '\n' for f in ['gfx', 'teams', 'match', 'render', 'fk', 'audio', 'music', 'intro', 'ui'])
assert '</script' not in s
def ff(n, g):
    b = base64.b64encode(open(f'fonts/{g}-latin-400-normal.woff2', 'rb').read()).decode()
    return "@font-face{font-family:'%s';font-weight:400 700;src:url(data:font/woff2;base64,%s) format('woff2')}" % (n, b)
HEAD = '<link rel="manifest" href="manifest.json"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png"><meta name="apple-mobile-web-app-title" content="Súper Potrero">\n<style>'
h = open('src/page.html', encoding='utf-8').read().replace('<style>', HEAD, 1)
h = h.replace('/*FONTS*/', ff('Press Start 2P', 'press-start-2p') + '\n' + ff('Jersey 15', 'jersey-15')).replace('/*CODE*/', "'use strict';{\n" + s + '\n}')
open('index.html', 'w', encoding='utf-8').write(h)
