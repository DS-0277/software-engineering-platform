"""Pictures for the Swift course's infographics, made from the same models as the 3D labs.

  python tools/swift-3d/pics.py [<name> ...]     renders swift/visuals/pics/<name>.jpg   (no names: the missing ones)
"""
import os, sys, runpy
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kotlin-3d'))
import pics
from pics import *
pics.OUT = OUT = os.path.join(HERE, '..', '..', 'swift', 'visuals', 'pics'); os.makedirs(OUT, exist_ok=True)
argv, sys.argv = sys.argv, sys.argv[:1]
PROPS.update(runpy.run_path(os.path.join(HERE, 'boats.py'), run_name='boats')['PROPS']); sys.argv = argv
PICS.clear()

def boat(kind, x, y, s=1, tint=None, rz=0):
    """a painted hull together with the part that keeps its own colours"""
    put('t_'+kind, x, y, 0, s, rz, tint); put(kind+'_kit', x, y, 0, s, rz)

@pic
def ports():
    stage('sand'); box((60, 9, .06), (0, -1.5, .02), mat(0x5fa39b, .35), .02)
    for i in range(44): box((.7+.3*(i % 3), .05, .02), (-9+i*.42, -4.2+(i*2.37) % 6.8, .06), mat(0xa9d2c6, .5), .02, seg=2)
    boat('ferry', -.4, .9, 1.0, 'persimmon'); boat('boat', -3.0, -.7, 1.0, 'mustard'); boat('sloop', 3.2, -.4, 1.0, 'plum'); put('t_sail', 3.2, -.4, 0, 1.0, 0, 'mustard')
    for x in (-5.8, 5.6): box((3.6, 5.2, .3), (x*1.08, .4, .1), W('oak'), .04)
    put('phone', -5.6, -.9, .26, .9, 16); put('laptop', -5.7, 1.1, .26, .95, 14); put('server', 5.5, 1.3, .26, .95, -14); put('bollard', 4.7, -1.3, .26, 1); put('t_buoy', 1.3, -1.6, .02, .7, 0, 'persimmon')
    bot(5.7, -.9, .26, .8, -16, (0, 120)); plant(-7.2, 3.6, 0, 1.4, 'clay', 14, 3); plant(7.2, 3.6, 0, 1.4, 'teal', 14, 8)
    shot('ports', look=(0, 0, .95), lens=30.5)

if __name__ == '__main__':
    names = argv[1:] or [n for n in PICS if not os.path.exists(f'{OUT}/{n}.jpg')]
    for n in names: PICS[n]()
