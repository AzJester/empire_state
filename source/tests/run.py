"""Run the twin's automated tests in headless Chrome, several at once.

Usage: python source/tests/run.py [name ...]        (no names: all of them)
       python source/tests/run.py --js "code"       (run one snippet against the simulation modules)
Tests in sim_*.js use only the simulation modules. Tests in page_*.js run inside the complete page.
A test calls ok(condition, text) and log(text). Chrome must be installed.
Page tests run with real drawing on Windows. Elsewhere, or with TWIN_DRAW=0, the page sends its drawing commands nowhere:
everything but the picture itself is tested, and no graphics card is needed. No test reaches the internet.
"""
import concurrent.futures as cf
import glob
import json
import os
import pathlib
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import types

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
CHROME = next((p for p in (r'C:\Program Files\Google\Chrome\Application\chrome.exe',
                           r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe') if os.path.exists(p)), 'google-chrome')
PRE = ("const log=t=>console.log('T| '+t),ok=(c,t)=>console.log('T| '+(c?'pass ':'FAIL ')+String(t).replace(/\\s*\\n\\s*/g,' '));"
       "addEventListener('error',e=>console.log('T| FAIL page error: '+e.message));")
DRAW = os.environ.get('TWIN_DRAW', '1' if os.name == 'nt' else '0') != '0'
NODRAW = ("for(const C of[self.WebGL2RenderingContext,self.WebGLRenderingContext])if(C)for(const k of['drawElements','drawArrays','drawElementsInstanced',"
          "'drawArraysInstanced','blitFramebuffer','generateMipmap'])if(C.prototype[k])C.prototype[k]=()=>{};")
ANGLE = ['--use-angle=d3d11'] if os.name == 'nt' else ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox']


def sim_page(code):
    sys.dont_write_bytecode = True
    sys.path.insert(0, SRC)
    sys.modules.setdefault('ezdxf', types.ModuleType('ezdxf'))
    import build_3d
    js = ''.join(open(p, encoding='utf-8-sig').read() for p in sorted(glob.glob(os.path.join(SRC, 'twin', '[01]*.js'))))
    js = js.replace('/*MODEL*/null', json.dumps(build_3d.data()))
    return f'<!DOCTYPE html><meta charset=utf-8><body><script>{PRE}</script><script>{{let G=null;{js}\n{{{code}\n}}log("done")}}</script>'


def chrome(page, limit=240):
    """Open a page, collect what it reports, and close the browser as soon as it says it is done."""
    d = tempfile.mkdtemp(prefix='twt_')
    p = os.path.join(d, 't.html')
    open(p, 'w', encoding='utf-8').write(page)
    b = subprocess.Popen([CHROME, '--headless=new', '--user-data-dir=' + os.path.join(d, 'p'), '--no-first-run', '--disable-extensions', *ANGLE,
                          '--host-resolver-rules=MAP * ~NOTFOUND', '--enable-logging=stderr', '--window-size=1400,900', pathlib.Path(p).as_uri()],
                         stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, encoding='utf-8', errors='replace', start_new_session=os.name != 'nt')

    def close():                                                  # the browser and the helper processes it started
        if os.name == 'nt':
            subprocess.run(['taskkill', '/F', '/T', '/PID', str(b.pid)], capture_output=True)
        else:
            try:
                os.killpg(b.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass

    stop, out = threading.Timer(limit, close), []
    stop.start()
    try:
        for line in b.stderr:
            m = re.search(r'CONSOLE[^"]*"T\| (.*?)", source', line)
            if m:
                out.append(m[1])
                if m[1] == 'done':
                    break
        else:
            out.append(f'FAIL the browser stopped or was closed after {limit} seconds')
    finally:
        stop.cancel()
        close()
        b.wait()
        shutil.rmtree(d, ignore_errors=True)
    return out


def run(name):
    code = open(os.path.join(HERE, name + '.js'), encoding='utf-8').read()
    if name.startswith('sim_'):
        out = chrome(sim_page(code))
    else:
        html = open(os.environ.get('TWIN_PAGE', os.path.join(os.path.dirname(SRC), 'Empire_State_Digital_Twin.html')), encoding='utf-8').read()
        out = chrome(html.replace('<head>', f'<head><script>{PRE}{"" if DRAW else NODRAW}</script>', 1)
                     + f'<script>setTimeout(async()=>{{try{{await self.twin.ready;{code}\n}}catch(e){{ok(false,e.stack)}}log("done")}},2500)</script>')
    if 'done' not in out:
        out.append('FAIL did not finish')
    return name, [l for l in out if l != 'done']


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if sys.argv[1:2] == ['--js']:
        print('\n'.join(chrome(sim_page(sys.argv[2]))))
        sys.exit()
    names = sys.argv[1:] or sorted(os.path.basename(p)[:-3] for p in glob.glob(os.path.join(HERE, '*_*.js')))
    bad = 0
    with cf.ThreadPoolExecutor(5 if os.name == 'nt' else 2) as ex:
        for n, lines in ex.map(run, names):
            f = sum(l.startswith('FAIL') for l in lines)
            bad += f
            print(f"{'FAILED' if f else 'ok':7}{n}", *lines, sep='\n    ')
    sys.exit(1 if bad else 0)
