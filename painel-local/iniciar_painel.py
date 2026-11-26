"""Servidor local sem dependências. Somente o pacote da entrega é servido."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from functools import partial
import webbrowser,sys
ROOT=Path(__file__).resolve().parent
class PainelHandler(SimpleHTTPRequestHandler):
    # No Windows, a associação de arquivos pode classificar .mjs como texto simples.
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.mjs':'application/javascript','.js':'application/javascript','.css':'text/css','.csv':'text/csv; charset=utf-8'}
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()
if __name__=='__main__':
    url='http://127.0.0.1:8765/painel/'
    handler=partial(PainelHandler,directory=str(ROOT))
    try: server=ThreadingHTTPServer(('127.0.0.1',8765),handler)
    except OSError:
        print('A porta 8765 já está ocupada. Feche a outra instância do painel e tente novamente.');raise
    print('Painel G2:',url,'\nServidor restrito a este computador. Pressione Ctrl+C para encerrar.')
    if '--no-browser' not in sys.argv:webbrowser.open(url)
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()
