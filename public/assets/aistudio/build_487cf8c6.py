from pathlib import Path
import json
here=Path(__file__).parent
data=json.loads((here.parent/'SecondBell-Track-B.json').read_text(encoding='utf8'))
page=(here/'template.html').read_text(encoding='utf8').replace('__CONTENT__',json.dumps(data).replace('<',chr(92)+'u003c'))
(here/'index.html').write_text(page,encoding='utf8')
