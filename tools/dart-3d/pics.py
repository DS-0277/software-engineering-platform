"""Pictures for the Dart course's infographics, made from the same models as the 3D labs.

  python tools/dart-3d/pics.py [<name> ...]     renders dart/visuals/pics/<name>.jpg   (no names: the missing ones)
"""
import os, sys, runpy
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kotlin-3d'))
import pics
from pics import *
pics.OUT = OUT = os.path.join(HERE, '..', '..', 'dart', 'visuals', 'pics'); os.makedirs(OUT, exist_ok=True)
argv, sys.argv = sys.argv, sys.argv[:1]
T = runpy.run_path(os.path.join(HERE, 'trains.py'), run_name='trains')['PROPS']; PROPS.update(T); sys.argv = argv
import kit
PICS.clear()

def train(name, x, y, s=1, tint=None, rz=0):
    """a painted part together with the part that keeps its own colours"""
    put(name, x, y, 0, s, rz, tint); kit_ = name[2:]+'_kit'
    if kit_ in PROPS: put(kit_, x, y, 0, s, rz)
def rails(x0, x1, y):
    for i in range(int((x1-x0)/2)+1): put('track', x0+i*2, y)

@pic
def destinations():
    stage('sand'); rails(-9, 9, .3)
    train('t_loco', 3.5, .3, 1.25, 'lake'); train('t_coach', .7, .3, 1.25, 'mustard'); train('t_coach', -1.95, .3, 1.25, 'persimmon'); train('t_hopper', -4.6, .3, 1.25, 'teal')
    put('phone', -5.2, .3, .85, .75, 18); put('t_cube', -4.4, .3, .85, .9, 25, 'plum'); put('laptop', -2.0, -2.0, 0, .85, 14); put('server', 5.9, 1.9, 0, .8, -14); put('signal', 6.4, -.9, 0, 1, 0); put('t_light', 6.4, -1.0, 2.0, 1, 0, 'moss')
    bot(1.6, -2.0, 0, .85, -12, (0, 120)); tree_ = [plant(-6.8, -1.6, 0, 1.0, 'clay', 14, 3), plant(-6.4, 2.2, 0, 1.3, 'teal', 14, 8)]
    shot('destinations', look=(0, 0, .95), lens=36)

if __name__ == '__main__':
    names = argv[1:] or [n for n in PICS if not os.path.exists(f'{OUT}/{n}.jpg')]
    for n in names: PICS[n]()
