import os,sys
D=os.path.dirname(os.path.abspath(__file__)); r=lambda p:open(os.path.join(D,p)).read()
h=r('../halo-workshop/page.html'); css=h[h.index('<style>'):h.index('</style>')+8]
page=r('page.html').replace('/*CSS*/',css).replace('/*CORE*/',r('../../core.js').replace('</script','<\\/script')).replace('/*CELLS*/',r('cells.json'))
open(sys.argv[1],'w').write(page)
